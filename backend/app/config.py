from functools import lru_cache
from typing import Any

from pydantic import field_validator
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
    database_url: str  # Changed from PostgresDsn to str to allow SQLite for testing

    # JWT
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30
    jwt_refresh_token_expire_days: int = 7
    password_reset_token_expire_hours: int = 1

    # GitHub OAuth
    github_client_id: str
    github_client_secret: str
    github_redirect_uri: str  # e.g., http://localhost:5173/auth/github/callback
    github_oauth_scope: str = "user:email"  # Default scope

    # Stripe
    stripe_api_key: str = ""
    stripe_webhook_secret: str = ""

    # Rate Limiting (Database-based for specific auth endpoints)
    max_login_attempts: int = 5
    login_attempt_window_minutes: int = 15
    max_login_attempts_per_ip: int = 20
    max_signup_attempts_per_ip: int = 5
    signup_attempt_window_minutes: int = 60
    max_password_reset_attempts_per_ip: int = 3
    password_reset_attempt_window_minutes: int = 15

    # Global Rate Limiting (SlowAPI - applies to all endpoints)
    rate_limit_enabled: bool = True
    rate_limit_per_minute: int = 100  # Requests per minute per IP
    rate_limit_storage_uri: str = (
        "memory://"  # For production, use Redis: redis://localhost:6379
    )

    # Email Configuration
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from_email: str = "noreply@secretvault.example.com"

    # Frontend URL
    frontend_url: str = "http://localhost:3000"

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
