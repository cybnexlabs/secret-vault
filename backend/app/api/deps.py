from typing import Annotated

from fastapi import Depends, HTTPException, Request, status
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.core.security import oauth2_scheme
from app.db.session import get_db as _get_db
from app.models.user import User

# Re-export for external use
get_db = _get_db
__all__ = [
    "get_db",
    "get_current_user",
    "get_current_active_user",
    "CurrentUser",
    "DbSession",
]


def get_current_user(
    request: Request,
    db: Annotated[Session, Depends(get_db)],
    token: Annotated[str | None, Depends(oauth2_scheme)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> User:
    """
    Get the current authenticated user from JWT token or API token.
    Supports both Authorization: Bearer <jwt_token> and Authorization: Bearer <api_token>
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if token is None:
        raise credentials_exception

    # First, try to decode as JWT token
    try:
        payload = jwt.decode(
            token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]
        )
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise credentials_exception

        user = db.query(User).filter(User.id == int(user_id)).first()
        if user is None:
            raise credentials_exception

        return user
    except JWTError:
        # If JWT decoding fails, try API token authentication
        pass

    # Try API token authentication
    from app.services.api_token_service import ApiTokenService

    api_token_service = ApiTokenService(db)
    api_token = api_token_service.verify_token(token)

    if api_token is None:
        raise credentials_exception

    # Get user from API token
    user = db.query(User).filter(User.id == api_token.user_id).first()
    if user is None:
        raise credentials_exception

    return user


def get_current_active_user(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    """Get the current active user."""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user",
        )
    return current_user


CurrentUser = Annotated[User, Depends(get_current_active_user)]
DbSession = Annotated[Session, Depends(get_db)]
