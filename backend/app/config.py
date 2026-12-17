"""Application settings and path configuration for NEXUS AI."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent


class Settings(BaseSettings):
    """Central configuration loaded from environment variables or defaults."""

    app_name: str = "NEXUS AI"
    app_env: str = "development"

    metadata_db_path: Path = BACKEND_DIR / "data" / "app_metadata.db"
    analytics_db_path: Path = BACKEND_DIR / "data" / "analytics_data.db"

    max_upload_mb: int = 25
    allowed_extensions: tuple[str, ...] = (".csv", ".xlsx")
    supported_industries: tuple[str, ...] = (
        "retail",
        "manufacturing",
        "healthcare",
        "banking",
    )

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    llm_provider: str = "openai"
    llm_api_key: str = ""
    llm_model: str = "gpt-4o-mini"
    llm_base_url: str = ""
    llm_timeout_seconds: float = 20.0

    sql_query_timeout_seconds: float = 3.0
    max_sql_limit: int = 500
    max_sql_retries: int = 2

    model_config = SettingsConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
