from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "voting-chain-api"
    debug: bool = False

    # Runtime (pooled). Use transaction-mode pooler endpoint.
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/voting"
    # Migrations/admin (direct, unpooled). Never run Alembic through a pooler.
    database_url_unpooled: str = "postgresql+psycopg://postgres:postgres@localhost:5432/voting"

    redis_url: str = "redis://localhost:6379/0"

    jwt_secret: str = "change-me"
    jwt_algorithm: str = "HS256"
    jwt_access_ttl_minutes: int = 30
    jwt_refresh_ttl_days: int = 14

    @field_validator("debug", mode="before")
    @classmethod
    def _parse_debug(cls, value: object) -> bool:
        if isinstance(value, bool):
            return value
        if isinstance(value, str):
            return value.strip().lower() in {"1", "true", "yes", "on", "debug"}
        return bool(value)


settings = Settings()
