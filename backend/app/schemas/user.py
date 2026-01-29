from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, field_validator

from app.core.username import UsernameValidationError, validate_username


class UserBase(BaseModel):
    email: EmailStr
    username: str | None = None
    github_username: str | None = None


class UserCreate(UserBase):
    password: str | None = None
    github_id: int | None = None


class UserUpdate(BaseModel):
    email: EmailStr | None = None
    username: str | None = None
    github_username: str | None = None
    is_active: bool | None = None

    @field_validator("username")
    @classmethod
    def validate_username_field(cls, v: str | None) -> str | None:
        """Validate username if provided."""
        if v is not None and v.strip():
            try:
                validate_username(v)
            except UsernameValidationError as e:
                raise ValueError(str(e)) from e
        return v


class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    github_id: int | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class UserProfileUpdate(BaseModel):
    """Schema for self-service profile updates."""

    username: str | None = None
    github_username: str | None = None
    avatar_url: str | None = None

    @field_validator("username")
    @classmethod
    def validate_username_field(cls, v: str | None) -> str | None:
        """Validate username if provided."""
        if v is not None and v.strip():
            try:
                validate_username(v)
            except UsernameValidationError as e:
                raise ValueError(str(e)) from e
        return v


class PasswordChangeRequest(BaseModel):
    """Schema for password change requests."""

    current_password: str
    new_password: str


class AccountDeleteRequest(BaseModel):
    """Schema for account deletion requests."""

    password: str
    confirmation: str


class UserDetailResponse(UserResponse):
    """Extended user response with additional details."""

    avatar_url: str | None = None
    teams_count: int = 0
