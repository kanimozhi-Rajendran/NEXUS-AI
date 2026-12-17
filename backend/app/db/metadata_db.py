"""Application metadata SQLite store (app_metadata.db).

Holds dataset registry records and application state. This database is never
exposed to the analytical SQL agent.
"""

import json
import sqlite3
from pathlib import Path
from typing import Any

from app.config import settings


def _connect(db_path: Path | None = None) -> sqlite3.Connection:
    path = db_path or settings.metadata_db_path
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path))
    conn.row_factory = sqlite3.Row
    return conn


def init_metadata_db(db_path: Path | None = None) -> None:
    """Create application metadata tables if they do not exist."""
    with _connect(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS datasets (
                id TEXT PRIMARY KEY,
                industry_id TEXT NOT NULL,
                display_name TEXT NOT NULL,
                original_filename TEXT NOT NULL,
                table_name TEXT NOT NULL UNIQUE,
                row_count INTEGER NOT NULL,
                col_count INTEGER NOT NULL,
                schema_json TEXT NOT NULL,
                quality_json TEXT NOT NULL,
                is_sample INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def _row_to_dataset(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "industry_id": row["industry_id"],
        "display_name": row["display_name"],
        "original_filename": row["original_filename"],
        "table_name": row["table_name"],
        "row_count": row["row_count"],
        "col_count": row["col_count"],
        "columns": json.loads(row["schema_json"]),
        "quality": json.loads(row["quality_json"]),
        "is_sample": bool(row["is_sample"]),
        "created_at": row["created_at"],
    }


def insert_dataset(record: dict[str, Any], db_path: Path | None = None) -> None:
    """Persist a newly ingested dataset record."""
    with _connect(db_path) as conn:
        conn.execute(
            """
            INSERT INTO datasets (
                id, industry_id, display_name, original_filename, table_name,
                row_count, col_count, schema_json, quality_json, is_sample, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record["id"],
                record["industry_id"],
                record["display_name"],
                record["original_filename"],
                record["table_name"],
                record["row_count"],
                record["col_count"],
                json.dumps(record["columns"]),
                json.dumps(record["quality"]),
                int(record.get("is_sample", False)),
                record["created_at"],
            ),
        )
        conn.commit()


def list_datasets(
    industry_id: str | None = None, db_path: Path | None = None
) -> list[dict[str, Any]]:
    """List registered datasets, optionally filtered by industry."""
    with _connect(db_path) as conn:
        if industry_id:
            rows = conn.execute(
                "SELECT * FROM datasets WHERE industry_id = ? ORDER BY created_at DESC",
                (industry_id,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM datasets ORDER BY created_at DESC"
            ).fetchall()
        return [_row_to_dataset(row) for row in rows]


def get_dataset(dataset_id: str, db_path: Path | None = None) -> dict[str, Any] | None:
    """Fetch a single dataset record by ID."""
    with _connect(db_path) as conn:
        row = conn.execute(
            "SELECT * FROM datasets WHERE id = ?", (dataset_id,)
        ).fetchone()
        return _row_to_dataset(row) if row else None


def get_dataset_by_table_name(
    table_name: str, db_path: Path | None = None
) -> dict[str, Any] | None:
    """Fetch a single dataset record by its analytical table name."""
    with _connect(db_path) as conn:
        row = conn.execute(
            "SELECT * FROM datasets WHERE table_name = ?", (table_name,)
        ).fetchone()
        return _row_to_dataset(row) if row else None


def delete_dataset_record(dataset_id: str, db_path: Path | None = None) -> bool:
    """Delete a dataset metadata row. Returns True if a row was removed."""
    with _connect(db_path) as conn:
        cursor = conn.execute("DELETE FROM datasets WHERE id = ?", (dataset_id,))
        conn.commit()
        return cursor.rowcount > 0
