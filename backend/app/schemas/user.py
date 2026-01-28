from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class UserBase(BaseModel):
    email: EmailStr
    github_username: str | None = None


class UserCreate(UserBase):
    password: str | None = None
    github_id: int | None = None


class UserUpdate(BaseModel):
    email: EmailStr | None = None
    github_username: str | None = None
    is_active: bool | None = None


class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    github_id: int | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class UserProfileUpdate(BaseModel):
    """Schema for self-service profile updates."""

    github_username: str | None = None
    avatar_url: str | None = None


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
