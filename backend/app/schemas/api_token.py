from datetime import datetime

from pydantic import BaseModel, Field


# Request schemas
class CreateApiTokenRequest(BaseModel):
    """Request to create a new API token."""

    name: str = Field(..., min_length=1, max_length=255, description="Token name")
    description: str | None = Field(None, description="Optional token description")
    scopes: str = Field(
        default="read:secrets,write:secrets",
        description="Comma-separated list of scopes",
    )
    expires_at: datetime | None = Field(
        None, description="Optional expiration date"
    )


class UpdateApiTokenRequest(BaseModel):
    """Request to update an API token."""

    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    scopes: str | None = None


class RevokeApiTokenRequest(BaseModel):
    """Request to revoke an API token."""

    token_id: int = Field(..., description="ID of the token to revoke")


# Response schemas
class ApiTokenResponse(BaseModel):
    """Response containing API token details (without sensitive token value)."""

    id: int
    user_id: int
    name: str
    description: str | None
    token_prefix: str
    scopes: str
    expires_at: datetime | None
    last_used_at: datetime | None
    revoked: bool
    created_at: datetime
    revoked_at: datetime | None

    class Config:
        from_attributes = True


class CreateApiTokenResponse(BaseModel):
    """Response when creating a new API token (includes full token value)."""

    id: int
    user_id: int
    name: str
    description: str | None
    token: str = Field(..., description="Full token value - ONLY shown on creation")
    token_prefix: str
    scopes: str
    expires_at: datetime | None
    created_at: datetime
    message: str = Field(
        default="Store this token securely. It will not be shown again.",
        description="Warning message",
    )

    class Config:
        from_attributes = True


class RevokeApiTokenResponse(BaseModel):
    """Response when revoking an API token."""

    message: str = Field(default="API token has been revoked successfully.")


class ListApiTokensResponse(BaseModel):
    """Response containing a list of API tokens."""

    tokens: list[ApiTokenResponse]
    total: int
