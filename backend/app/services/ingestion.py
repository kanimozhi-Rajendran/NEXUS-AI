"""Dataset upload validation, column sanitization, and quality profiling."""

from io import BytesIO
from pathlib import Path
import re
from typing import Any
import uuid
from datetime import datetime, timezone

import numpy as np
import pandas as pd

from app.config import settings
from app.db.analytics_db import validate_table_identifier


class DatasetValidationError(ValueError):
    """Raised when an uploaded dataset fails format, size, or content checks."""


_SQLITE_KEYWORDS = {
    "select", "from", "where", "group", "order", "by", "limit", "join", "on",
    "as", "and", "or", "not", "in", "is", "null", "table", "index", "create",
    "drop", "alter", "insert", "update", "delete", "values", "set", "union",
    "with", "having", "distinct", "case", "when", "then", "else", "end",
}


def validate_upload_basics(filename: str, content: bytes) -> str:
    """Validate filename extension and payload size before parsing."""
    if not filename:
        raise DatasetValidationError("Filename is required.")

    ext = Path(filename).suffix.lower()
    if ext not in settings.allowed_extensions:
        allowed = ", ".join(settings.allowed_extensions)
        raise DatasetValidationError(
            f"Unsupported file type '{ext}'. Allowed formats: {allowed}."
        )

    if not content:
        raise DatasetValidationError("Uploaded file is empty.")

    if len(content) > settings.max_upload_bytes:
        raise DatasetValidationError(
            f"File exceeds the {settings.max_upload_mb} MB upload limit."
        )
    return ext


def parse_tabular_bytes(ext: str, content: bytes) -> pd.DataFrame:
    """Parse CSV or Excel bytes into a Pandas DataFrame with encoding fallbacks."""
    try:
        if ext == ".csv":
            df = _read_csv_with_fallback(content)
        elif ext == ".xlsx":
            df = pd.read_excel(BytesIO(content), engine="openpyxl")
        else:
            raise DatasetValidationError(f"Unsupported extension: {ext}")
    except DatasetValidationError:
        raise
    except Exception as exc:
        raise DatasetValidationError(f"Could not parse file: {exc}") from exc

    # Drop completely empty rows/columns often left by Excel exports
    df = df.dropna(how="all").dropna(axis=1, how="all")

    if df.empty or len(df.columns) == 0:
        raise DatasetValidationError(
            "The uploaded file contains no usable rows or columns."
        )
    return df


def _read_csv_with_fallback(content: bytes) -> pd.DataFrame:
    last_error: Exception | None = None
    for encoding in ("utf-8-sig", "utf-8", "latin-1"):
        try:
            return pd.read_csv(BytesIO(content), encoding=encoding)
        except UnicodeDecodeError as exc:
            last_error = exc
    raise DatasetValidationError(
        f"Unable to decode CSV text encoding: {last_error}"
    )


def sanitize_column_names(df: pd.DataFrame) -> tuple[pd.DataFrame, list[dict[str, str]]]:
    """Normalize column headers to unique, SQLite-safe snake_case identifiers."""
    clean_names: list[str] = []
    mapping: list[dict[str, str]] = []
    seen: dict[str, int] = {}

    for idx, raw_col in enumerate(df.columns, start=1):
        original = str(raw_col).strip()
        slug = re.sub(r"[^a-zA-Z0-9]+", "_", original.lower()).strip("_")

        if not slug:
            slug = f"column_{idx}"
        if slug[0].isdigit():
            slug = f"col_{slug}"
        if slug in _SQLITE_KEYWORDS:
            slug = f"{slug}_col"

        count = seen.get(slug, 0) + 1
        seen[slug] = count
        final_name = slug if count == 1 else f"{slug}_{count}"

        clean_names.append(final_name)
        mapping.append({"original": original, "sanitized": final_name})

    cleaned = df.copy()
    cleaned.columns = clean_names
    return cleaned, mapping


def clean_and_infer_types(df: pd.DataFrame) -> pd.DataFrame:
    """Safely convert currency/comma-formatted strings to numeric where appropriate."""
    result = df.copy()
    for col in result.columns:
        if pd.api.types.is_object_dtype(result[col]) or pd.api.types.is_string_dtype(result[col]):
            series = result[col].astype("string").str.strip()
            non_null = series.dropna()
            if len(non_null) == 0:
                continue

            # Attempt currency/comma stripping (e.g., "$1,250.50")
            stripped = non_null.str.replace(r"[,$]", "", regex=True)
            numeric_try = pd.to_numeric(stripped, errors="coerce")
            if numeric_try.notna().mean() >= 0.85:
                full_stripped = series.str.replace(r"[,$]", "", regex=True)
                result[col] = pd.to_numeric(full_stripped, errors="coerce")
    return result


def _sqlite_type_label(series: pd.Series) -> str:
    if pd.api.types.is_bool_dtype(series):
        return "BOOLEAN"
    if pd.api.types.is_integer_dtype(series):
        return "INTEGER"
    if pd.api.types.is_float_dtype(series):
        return "REAL"
    if pd.api.types.is_datetime64_any_dtype(series):
        return "DATETIME"
    return "TEXT"


def build_profile(
    df: pd.DataFrame, column_mapping: list[dict[str, str]]
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Build column-level schema metadata and dataset-level quality summary."""
    row_count = int(len(df))
    col_count = int(len(df.columns))
    duplicate_rows = int(df.duplicated().sum())
    total_nulls = int(df.isna().sum().sum())

    orig_lookup = {item["sanitized"]: item["original"] for item in column_mapping}
    schema_cols: list[dict[str, Any]] = []
    warnings: list[str] = []

    if row_count < 30:
        warnings.append(
            f"Dataset has only {row_count} rows; ML modeling typically needs at least 30 rows."
        )
    if duplicate_rows > 0:
        warnings.append(f"Detected {duplicate_rows} exact duplicate row(s).")

    for col in df.columns:
        series = df[col]
        null_count = int(series.isna().sum())
        null_pct = round((null_count / row_count) * 100, 2) if row_count else 0.0
        unique_count = int(series.nunique(dropna=True))

        samples_raw = series.dropna().head(3).tolist()
        samples = [
            item.item() if isinstance(item, np.generic) else str(item)
            if not isinstance(item, (int, float, bool, str))
            else item
            for item in samples_raw
        ]

        if null_pct > 25.0:
            warnings.append(f"Column '{col}' has {null_pct}% missing values.")

        schema_cols.append(
            {
                "name": col,
                "original_name": orig_lookup.get(col, col),
                "pandas_dtype": str(series.dtype),
                "sql_type": _sqlite_type_label(series),
                "null_count": null_count,
                "null_pct": null_pct,
                "unique_count": unique_count,
                "sample_values": samples,
            }
        )

    quality = {
        "row_count": row_count,
        "col_count": col_count,
        "duplicate_rows": duplicate_rows,
        "total_nulls": total_nulls,
        "completeness_pct": round(
            (1.0 - (total_nulls / (row_count * col_count))) * 100, 2
        )
        if row_count and col_count
        else 100.0,
        "warnings": warnings,
    }
    return schema_cols, quality


def prepare_dataset_payload(
    filename: str,
    content: bytes,
    industry_id: str,
    display_name: str | None = None,
    table_name_override: str | None = None,
    is_sample: bool = False,
) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Validate, clean, profile, and package an uploaded dataset for storage."""
    if industry_id not in settings.supported_industries:
        supported = ", ".join(settings.supported_industries)
        raise DatasetValidationError(
            f"Invalid industry '{industry_id}'. Choose one of: {supported}."
        )

    ext = validate_upload_basics(filename, content)
    raw_df = parse_tabular_bytes(ext, content)
    sanitized_df, col_map = sanitize_column_names(raw_df)
    clean_df = clean_and_infer_types(sanitized_df)
    schema_cols, quality = build_profile(clean_df, col_map)

    dataset_id = uuid.uuid4().hex[:12]
    if table_name_override:
        try:
            table_name = validate_table_identifier(table_name_override)
        except ValueError as exc:
            raise DatasetValidationError(f"Invalid table name '{table_name_override}'.") from exc
    else:
        table_name = f"ds_{industry_id}_{dataset_id[:8]}"

    label = (display_name or Path(filename).stem).strip() or f"Dataset {dataset_id[:6]}"

    record = {
        "id": dataset_id,
        "industry_id": industry_id,
        "display_name": label,
        "original_filename": filename,
        "table_name": table_name,
        "row_count": quality["row_count"],
        "col_count": quality["col_count"],
        "columns": schema_cols,
        "quality": quality,
        "is_sample": is_sample,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    return clean_df, record
