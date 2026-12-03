"""Dataset upload, listing, profiling, and deletion endpoints."""

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile, status

from app.db.analytics_db import drop_table, preview_table, write_dataframe_table
from app.db.metadata_db import (
    delete_dataset_record,
    get_dataset,
    insert_dataset,
    list_datasets,
)
from app.schemas.dataset import (
    DatasetProfileResponse,
    DatasetSummary,
    DeleteDatasetResponse,
)
from app.services.ingestion import DatasetValidationError, prepare_dataset_payload

router = APIRouter(prefix="/api/datasets", tags=["datasets"])


@router.post(
    "/upload",
    response_model=DatasetProfileResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_dataset(
    file: UploadFile = File(...),
    industry_id: str = Form("retail"),
    display_name: str | None = Form(None),
) -> DatasetProfileResponse:
    """Validate, clean, profile, and store a CSV/Excel dataset."""
    content = await file.read()
    try:
        clean_df, record = prepare_dataset_payload(
            filename=file.filename or "",
            content=content,
            industry_id=industry_id.strip().lower(),
            display_name=display_name,
        )
    except DatasetValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    write_dataframe_table(clean_df, record["table_name"])
    insert_dataset(record)
    preview = preview_table(record["table_name"], limit=20)
    return DatasetProfileResponse(**record, preview_rows=preview)


@router.get("", response_model=list[DatasetSummary])
def get_datasets(industry_id: str | None = Query(None)) -> list[DatasetSummary]:
    """List registered datasets, optionally filtered by industry."""
    normalized = industry_id.strip().lower() if industry_id else None
    rows = list_datasets(industry_id=normalized)
    return [DatasetSummary(**row) for row in rows]


@router.get("/{dataset_id}/profile", response_model=DatasetProfileResponse)
def get_dataset_profile(
    dataset_id: str,
    limit: int = Query(20, ge=1, le=100),
) -> DatasetProfileResponse:
    """Return full schema, data quality metrics, and sample rows for a dataset."""
    record = get_dataset(dataset_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dataset '{dataset_id}' not found.",
        )

    preview = preview_table(record["table_name"], limit=limit)
    return DatasetProfileResponse(**record, preview_rows=preview)


@router.delete("/{dataset_id}", response_model=DeleteDatasetResponse)
def remove_dataset(dataset_id: str) -> DeleteDatasetResponse:
    """Remove both metadata entry and analytical SQLite table for a dataset."""
    record = get_dataset(dataset_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dataset '{dataset_id}' not found.",
        )

    drop_table(record["table_name"])
    delete_dataset_record(dataset_id)
    return DeleteDatasetResponse(
        deleted=True,
        id=dataset_id,
        message=f"Dataset '{record['display_name']}' deleted.",
    )
