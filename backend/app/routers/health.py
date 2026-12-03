"""Health check endpoint."""

from fastapi import APIRouter

from app.config import settings

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health")
def health_check() -> dict[str, object]:
    """Return service status and Phase 1 configuration metadata."""
    return {
        "status": "ok",
        "app_name": settings.app_name,
        "phase": "phase_1_data_layer",
        "supported_industries": list(settings.supported_industries),
        "llm_configured": bool(settings.llm_api_key.strip()),
    }
