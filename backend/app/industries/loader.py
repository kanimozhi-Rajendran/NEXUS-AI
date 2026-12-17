"""JSON-driven industry configuration loader and sample dataset integrator."""

import json
from pathlib import Path
from typing import Any

from app.config import BACKEND_DIR, settings
from app.db.analytics_db import (
    preview_table,
    validate_table_identifier,
    write_dataframe_table,
)
from app.db.metadata_db import get_dataset_by_table_name, insert_dataset
from app.services.ingestion import prepare_dataset_payload


INDUSTRIES_DIR = Path(__file__).resolve().parent
SAMPLE_DATA_DIR = BACKEND_DIR / "sample_data"

_REQUIRED_FIELDS: tuple[str, ...] = (
    "industry_id",
    "display_name",
    "description",
    "table_name",
    "sample_file",
    "column_mappings",
    "data_types",
    "business_glossary",
    "kpis",
    "suggested_questions",
    "recommended_charts",
    "fallback_sql_templates",
)


class IndustryConfigError(ValueError):
    """Raised when an industry configuration is unknown, missing, or invalid."""


def _validate_config_structure(data: Any, expected_id: str, source_path: Path) -> dict[str, Any]:
    if not isinstance(data, dict):
        raise IndustryConfigError(
            f"Industry configuration '{source_path.name}' must be a JSON object."
        )

    missing = [field for field in _REQUIRED_FIELDS if field not in data]
    if missing:
        raise IndustryConfigError(
            f"Industry configuration '{expected_id}' is missing required fields: {', '.join(missing)}."
        )

    if data["industry_id"] != expected_id:
        raise IndustryConfigError(
            f"Industry ID mismatch in '{source_path.name}': expected '{expected_id}', got '{data['industry_id']}'."
        )

    for str_field in ("display_name", "description", "table_name", "sample_file"):
        if not isinstance(data[str_field], str) or not data[str_field].strip():
            raise IndustryConfigError(
                f"Industry '{expected_id}' field '{str_field}' must be a non-empty string."
            )

    try:
        validate_table_identifier(data["table_name"])
    except ValueError as exc:
        raise IndustryConfigError(
            f"Industry '{expected_id}' has invalid table_name '{data['table_name']}'."
        ) from exc

    col_mappings = data["column_mappings"]
    data_types = data["data_types"]
    if not isinstance(col_mappings, dict) or not col_mappings:
        raise IndustryConfigError(
            f"Industry '{expected_id}' must define non-empty 'column_mappings'."
        )
    if not isinstance(data_types, dict) or set(col_mappings.keys()) != set(data_types.keys()):
        raise IndustryConfigError(
            f"Industry '{expected_id}' 'data_types' keys must match 'column_mappings' keys."
        )

    for col_name, meta in col_mappings.items():
        if (
            not isinstance(meta, dict)
            or not isinstance(meta.get("label"), str)
            or not isinstance(meta.get("description"), str)
        ):
            raise IndustryConfigError(
                f"Industry '{expected_id}' column '{col_name}' must include 'label' and 'description'."
            )

    if not isinstance(data["business_glossary"], dict) or not data["business_glossary"]:
        raise IndustryConfigError(
            f"Industry '{expected_id}' must define a non-empty 'business_glossary'."
        )

    for list_field in ("kpis", "suggested_questions", "recommended_charts", "fallback_sql_templates"):
        if not isinstance(data[list_field], list) or not data[list_field]:
            raise IndustryConfigError(
                f"Industry '{expected_id}' must define a non-empty '{list_field}' list."
            )

    return data


def get_industry_config(
    industry_id: str,
    industries_dir: Path | None = None,
) -> dict[str, Any]:
    """Load and validate a single industry configuration JSON by ID."""
    if not isinstance(industry_id, str) or not industry_id.strip():
        raise IndustryConfigError("Industry ID must be a non-empty string.")

    normalized = industry_id.strip().lower()
    if normalized not in settings.supported_industries:
        supported = ", ".join(settings.supported_industries)
        raise IndustryConfigError(
            f"Unknown industry '{industry_id}'. Supported industries: {supported}."
        )

    base_dir = industries_dir or INDUSTRIES_DIR
    config_path = base_dir / f"{normalized}.json"
    if not config_path.exists():
        raise IndustryConfigError(
            f"Configuration file not found for industry '{normalized}'."
        )

    try:
        raw = json.loads(config_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise IndustryConfigError(
            f"Malformed JSON in '{config_path.name}': {exc.msg}."
        ) from exc

    return _validate_config_structure(raw, normalized, config_path)


def list_industries(industries_dir: Path | None = None) -> list[dict[str, Any]]:
    """Load and return all configured industry profiles in canonical order."""
    return [
        get_industry_config(industry_id, industries_dir=industries_dir)
        for industry_id in settings.supported_industries
    ]


def load_sample_dataset(
    industry_id: str,
    industries_dir: Path | None = None,
    sample_data_dir: Path | None = None,
    refresh: bool = False,
) -> dict[str, Any]:
    """Ingest an industry's sample CSV through the Phase 1 pipeline into SQLite.

    Returns the dataset profile record including preview_rows.
    """
    config = get_industry_config(industry_id, industries_dir=industries_dir)
    table_name = config["table_name"]

    existing = get_dataset_by_table_name(table_name)
    if existing and not refresh:
        preview = preview_table(table_name, limit=20)
        return {**existing, "preview_rows": preview}

    csv_dir = sample_data_dir or SAMPLE_DATA_DIR
    csv_path = csv_dir / config["sample_file"]
    if not csv_path.exists():
        raise IndustryConfigError(
            f"Sample dataset file '{config['sample_file']}' not found for '{config['industry_id']}'."
        )

    content = csv_path.read_bytes()
    clean_df, record = prepare_dataset_payload(
        filename=csv_path.name,
        content=content,
        industry_id=config["industry_id"],
        display_name=f"{config['display_name']} (Sample)",
        table_name_override=table_name,
        is_sample=True,
    )

    write_dataframe_table(clean_df, table_name)
    if not existing:
        insert_dataset(record)
        saved_record = record
    else:
        saved_record = existing

    preview = preview_table(table_name, limit=20)
    return {**saved_record, "preview_rows": preview}
