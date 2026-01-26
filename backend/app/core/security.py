import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from typing import Any

from fastapi.security import OAuth2PasswordBearer
from jose import jwt
from passlib.context import CryptContext

from app.config import get_settings

settings = get_settings()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)


def create_access_token(
    subject: int | str, expires_delta: timedelta | None = None
) -> str:
    """Create a JWT access token."""
    if expires_delta:
        expire = datetime.now(UTC) + expires_delta
    else:
        expire = datetime.now(UTC) + timedelta(
            minutes=settings.jwt_access_token_expire_minutes
        )
    to_encode: dict[str, Any] = {"exp": expire, "sub": str(subject)}
    encoded_jwt: str = jwt.encode(
        to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
    )
    return encoded_jwt


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    result: bool = pwd_context.verify(plain_password, hashed_password)
    return result


def get_password_hash(password: str) -> str:
    """Hash a password."""
    hashed: str = pwd_context.hash(password)
    return hashed


def decode_token(token: str) -> dict[str, Any] | None:
    """Decode and verify a JWT token."""
    try:
        payload: dict[str, Any] = jwt.decode(
            token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]
        )
        return payload
    except jwt.JWTError:
        return None


def create_refresh_token() -> str:
    """Create a secure random refresh token."""
    return secrets.token_urlsafe(64)


def create_password_reset_token() -> str:
    """Create a secure random password reset token."""
    return secrets.token_urlsafe(32)


def create_refresh_token_expiration() -> datetime:
    """Calculate refresh token expiration (7 days from now)."""
    return datetime.now(UTC) + timedelta(days=settings.jwt_refresh_token_expire_days)


def create_password_reset_expiration() -> datetime:
    """Calculate password reset token expiration (1 hour from now)."""
    return datetime.now(UTC) + timedelta(
        hours=settings.password_reset_token_expire_hours
    )


def create_api_token() -> str:
    """
    Create a secure random API token with prefix.
    Format: sv_<random_string> (sv = SecretVault)
    """
    random_part = secrets.token_urlsafe(32)
    return f"sv_{random_part}"


def hash_api_token(token: str) -> str:
    """
    Hash an API token for secure storage.
    Uses SHA-256 for hashing (not bcrypt, as API tokens are already random).
    """
    return hashlib.sha256(token.encode()).hexdigest()


def get_api_token_prefix(token: str) -> str:
    """
    Extract the prefix from an API token for display purposes.
    Returns first 12 characters (e.g., "sv_1234...")
    """
    if len(token) > 12:
        return token[:12] + "..."
    return token
