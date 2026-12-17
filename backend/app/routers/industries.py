"""Industry configuration discovery and sample dataset loading endpoints."""

from fastapi import APIRouter, HTTPException, status

from app.industries.loader import (
    IndustryConfigError,
    get_industry_config,
    list_industries,
    load_sample_dataset,
)
from app.schemas.dataset import DatasetProfileResponse

router = APIRouter(prefix="/api/industries", tags=["industries"])


@router.get("")
def get_all_industries() -> list[dict]:
    """Return all configured industry profiles."""
    try:
        return list_industries()
    except IndustryConfigError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc


@router.get("/{industry_id}")
def get_industry(industry_id: str) -> dict:
    """Return a single industry configuration by ID."""
    try:
        return get_industry_config(industry_id)
    except IndustryConfigError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


@router.post(
    "/{industry_id}/load-sample",
    response_model=DatasetProfileResponse,
    status_code=status.HTTP_200_OK,
)
def load_industry_sample(industry_id: str) -> DatasetProfileResponse:
    """Load the industry sample CSV into SQLite via the Phase 1 ingestion pipeline."""
    try:
        profile = load_sample_dataset(industry_id)
        return DatasetProfileResponse(**profile)
    except IndustryConfigError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
