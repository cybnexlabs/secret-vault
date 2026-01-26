from datetime import UTC, datetime

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_api_token, get_api_token_prefix, hash_api_token
from app.models.api_token import ApiToken
from app.schemas.api_token import CreateApiTokenRequest, UpdateApiTokenRequest


class ApiTokenService:
    """Service for managing API tokens (integration tokens)."""

    def __init__(self, db: Session):
        self.db = db

    def create_token(
        self, user_id: int, request: CreateApiTokenRequest
    ) -> tuple[ApiToken, str]:
        """
        Create a new API token for a user.
        Returns (token_model, raw_token_string)
        The raw token is only available at creation time.
        """
        # Generate new token
        raw_token = create_api_token()
        token_hash = hash_api_token(raw_token)
        token_prefix = get_api_token_prefix(raw_token)

        # Create token model
        api_token = ApiToken(
            user_id=user_id,
            name=request.name,
            description=request.description,
            token_hash=token_hash,
            token_prefix=token_prefix,
            scopes=request.scopes,
            expires_at=request.expires_at,
        )

        self.db.add(api_token)
        self.db.commit()
        self.db.refresh(api_token)

        return api_token, raw_token

    def list_tokens(self, user_id: int) -> list[ApiToken]:
        """List all API tokens for a user (excluding revoked ones by default)."""
        tokens = (
            self.db.query(ApiToken)
            .filter(ApiToken.user_id == user_id, ApiToken.revoked == False)  # noqa: E712
            .order_by(ApiToken.created_at.desc())
            .all()
        )
        return tokens

    def list_all_tokens(self, user_id: int) -> list[ApiToken]:
        """List all API tokens for a user (including revoked ones)."""
        tokens = (
            self.db.query(ApiToken)
            .filter(ApiToken.user_id == user_id)
            .order_by(ApiToken.created_at.desc())
            .all()
        )
        return tokens

    def get_token_by_id(self, token_id: int, user_id: int) -> ApiToken:
        """Get a specific API token by ID for a user."""
        token = (
            self.db.query(ApiToken)
            .filter(ApiToken.id == token_id, ApiToken.user_id == user_id)
            .first()
        )

        if not token:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="API token not found",
            )

        return token

    def update_token(
        self, token_id: int, user_id: int, request: UpdateApiTokenRequest
    ) -> ApiToken:
        """Update an API token's metadata (name, description, scopes)."""
        token = self.get_token_by_id(token_id, user_id)

        if token.revoked:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot update a revoked token",
            )

        # Update fields if provided
        if request.name is not None:
            token.name = request.name
        if request.description is not None:
            token.description = request.description
        if request.scopes is not None:
            token.scopes = request.scopes

        self.db.commit()
        self.db.refresh(token)

        return token

    def revoke_token(self, token_id: int, user_id: int) -> None:
        """Revoke an API token."""
        token = self.get_token_by_id(token_id, user_id)

        if token.revoked:
            # Already revoked, no-op
            return

        token.revoked = True
        token.revoked_at = datetime.now(UTC)
        self.db.commit()

    def revoke_all_user_tokens(self, user_id: int) -> None:
        """Revoke all API tokens for a user."""
        self.db.query(ApiToken).filter(
            ApiToken.user_id == user_id,
            ApiToken.revoked == False,  # noqa: E712
        ).update({"revoked": True, "revoked_at": datetime.now(UTC)})
        self.db.commit()

    def verify_token(self, raw_token: str) -> ApiToken | None:
        """
        Verify an API token and return the token model if valid.
        Updates last_used_at timestamp.
        Returns None if token is invalid, revoked, or expired.
        """
        token_hash = hash_api_token(raw_token)

        token = (
            self.db.query(ApiToken).filter(ApiToken.token_hash == token_hash).first()
        )

        if not token:
            return None

        # Check if revoked
        if token.revoked:
            return None

        # Check if expired
        if token.expires_at and token.expires_at < datetime.now(UTC):
            return None

        # Update last_used_at
        token.last_used_at = datetime.now(UTC)
        self.db.commit()

        return token

    def cleanup_expired_tokens(self) -> int:
        """
        Clean up expired tokens by marking them as revoked.
        Returns the number of tokens cleaned up.
        """
        now = datetime.now(UTC)

        # Find expired tokens that are not yet revoked
        expired_tokens = (
            self.db.query(ApiToken)
            .filter(
                ApiToken.expires_at < now,
                ApiToken.revoked == False,  # noqa: E712
            )
            .all()
        )

        count = len(expired_tokens)

        # Revoke them
        for token in expired_tokens:
            token.revoked = True
            token.revoked_at = now

        if count > 0:
            self.db.commit()

        return count
