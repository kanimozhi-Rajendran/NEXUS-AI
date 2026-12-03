"""Pydantic models for dataset upload, listing, profiling, and deletion."""

from typing import Any
from pydantic import BaseModel


class ColumnProfile(BaseModel):
    name: str
    original_name: str
    pandas_dtype: str
    sql_type: str
    null_count: int
    null_pct: float
    unique_count: int
    sample_values: list[Any]


class QualitySummary(BaseModel):
    row_count: int
    col_count: int
    duplicate_rows: int
    total_nulls: int
    completeness_pct: float
    warnings: list[str]


class DatasetSummary(BaseModel):
    id: str
    industry_id: str
    display_name: str
    original_filename: str
    table_name: str
    row_count: int
    col_count: int
    is_sample: bool
    created_at: str


class DatasetProfileResponse(DatasetSummary):
    columns: list[ColumnProfile]
    quality: QualitySummary
    preview_rows: list[dict[str, Any]]


class DeleteDatasetResponse(BaseModel):
    deleted: bool
    id: str
    message: str
