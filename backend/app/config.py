from functools import lru_cache
from typing import Any

from pydantic import PostgresDsn, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # Application
    app_name: str = "SecretVault"
    debug: bool = False
    secret_key: str

    # Database
    database_url: PostgresDsn

    # JWT
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30

    # GitHub OAuth
    github_client_id: str
    github_client_secret: str

    # Stripe
    stripe_api_key: str = ""
    stripe_webhook_secret: str = ""

    # Encryption
    master_key: str  # 32-byte hex-encoded key

    # CORS
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: Any) -> list[str]:
        if isinstance(v, str):
            import json

            result: list[str] = json.loads(v)
            return result
        return list(v) if not isinstance(v, list) else v

    @property
    def master_key_bytes(self) -> bytes:
        """Return the master key as bytes."""
        return bytes.fromhex(self.master_key)


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
