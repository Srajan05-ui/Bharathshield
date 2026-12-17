from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded only from environment or local .env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    app_name: str = "JanSuraksha API"
    database_url: str = "sqlite:///./data/bharatshield.db"
    bharatgen_api_url: str | None = None
    bharatgen_api_key: str | None = None
    bharatgen_model_name: str | None = None
    embedding_timeout_seconds: int = Field(default=10, ge=1, le=60)
    embedding_max_retries: int = Field(default=2, ge=0, le=5)
    secret_key: str = "development-only-change-me"
    allowed_origins: str = "http://localhost:5173"
    request_max_characters: int = Field(default=4_000, ge=100, le=20_000)
    rate_limit_per_minute: int = Field(default=30, ge=1, le=300)
    semantic_retrieval_enabled: bool = False
    semantic_request_timeout_seconds: float = Field(default=3.0, gt=0, le=30)
    semantic_similarity_threshold: float = Field(default=0.65, ge=0.0, le=1.0)

    @property
    def origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def semantic_configured(self) -> bool:
        return bool(self.bharatgen_api_url and self.bharatgen_api_key and self.bharatgen_model_name)


@lru_cache
def get_settings() -> Settings:
    return Settings()
