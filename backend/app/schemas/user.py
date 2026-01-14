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
