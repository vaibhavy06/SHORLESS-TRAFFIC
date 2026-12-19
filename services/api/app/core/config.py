from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "SHORLESS"
    APP_ENV: str = "development"
    API_V1_PREFIX: str = "/api/v1"
    SECRET_KEY: str = "shorless-dev-secret-change-in-production-9f8e7d6c5b4a"
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8081"

    DATABASE_URL: str = "sqlite:///./shorless.db"
    REDIS_URL: str = "redis://localhost:6379/0"
    CELERY_ENABLED: bool = False

    AUTH_PROVIDER: str = "local"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    STORAGE_BACKEND: str = "local"
    LOCAL_STORAGE_DIR: str = "./storage"
    MAX_UPLOAD_MB: int = 15
    SIGNED_URL_TTL_SECONDS: int = 900
    RAW_AUDIO_RETENTION_DAYS: int = 30

    AI_MODEL_BACKEND: str = "acoustic_dsp"
    AI_CONFIDENCE_THRESHOLD: float = 0.45

    CLUSTER_RADIUS_METERS: float = 400.0
    CLUSTER_TIME_HOURS: int = 72
    CLUSTER_MIN_REPORTS: int = 2

    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 180
    DEFAULT_CITY: str = "Kanpur"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def storage_path(self) -> Path:
        p = Path(self.LOCAL_STORAGE_DIR)
        p.mkdir(parents=True, exist_ok=True)
        return p


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
