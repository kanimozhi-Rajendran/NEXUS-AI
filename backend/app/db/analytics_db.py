"""Analytical SQLite store (analytics_data.db).

Holds only ingested user/sample dataset tables. Read operations use a read-only
SQLite URI connection so analytical queries cannot mutate stored data.
"""

import re
import sqlite3
from pathlib import Path
from typing import Any

import pandas as pd

from app.config import settings


_SAFE_IDENTIFIER_RE = re.compile(r"^[a-z][a-z0-9_]{0,62}$")


def validate_table_identifier(table_name: str) -> str:
    """Ensure internal analytical table names are strict lowercase identifiers."""
    if not _SAFE_IDENTIFIER_RE.match(table_name):
        raise ValueError(f"Unsafe analytical table identifier: {table_name}")
    return table_name


def init_analytics_db(db_path: Path | None = None) -> None:
    """Ensure the analytical SQLite database file exists."""
    path = db_path or settings.analytics_db_path
    path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(str(path)):
        pass


def write_dataframe_table(
    df: pd.DataFrame, table_name: str, db_path: Path | None = None
) -> None:
    """Persist a cleaned DataFrame as a table in analytics_data.db."""
    safe_name = validate_table_identifier(table_name)
    path = db_path or settings.analytics_db_path
    path.parent.mkdir(parents=True, exist_ok=True)

    with sqlite3.connect(str(path)) as conn:
        df.to_sql(safe_name, conn, if_exists="replace", index=False)


def preview_table(
    table_name: str, limit: int = 20, db_path: Path | None = None
) -> list[dict[str, Any]]:
    """Read preview rows from an analytical table in strict read-only mode."""
    safe_name = validate_table_identifier(table_name)
    safe_limit = max(1, min(limit, 100))
    path = (db_path or settings.analytics_db_path).resolve()

    uri = f"{path.as_uri()}?mode=ro"
    conn = sqlite3.connect(uri, uri=True)
    try:
        conn.execute("PRAGMA query_only = ON")
        df = pd.read_sql_query(f'SELECT * FROM "{safe_name}" LIMIT ?', conn, params=(safe_limit,))
        # Convert NaN/NaT to None for clean JSON serialization
        return df.where(pd.notnull(df), None).to_dict(orient="records")
    finally:
        conn.close()


def drop_table(table_name: str, db_path: Path | None = None) -> None:
    """Drop an analytical table when its dataset is deleted."""
    safe_name = validate_table_identifier(table_name)
    path = db_path or settings.analytics_db_path
    if not path.exists():
        return
    with sqlite3.connect(str(path)) as conn:
        conn.execute(f'DROP TABLE IF EXISTS "{safe_name}"')
        conn.commit()
