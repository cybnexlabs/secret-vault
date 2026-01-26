from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.user import UserResponse


class TeamMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    role: str
    created_at: datetime
    user: UserResponse | None = None


class TeamBase(BaseModel):
    name: str
    description: str | None = None


class TeamCreate(TeamBase):
    pass


class TeamUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    plan: str | None = None


class TeamResponse(TeamBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int
    billing_customer_id: str | None = None
    plan: str
    created_at: datetime


class TeamWithMembers(TeamResponse):
    members: list[TeamMemberResponse] = []


class TeamMemberCreate(BaseModel):
    user_id: int
    role: str = "developer"


class TeamMemberUpdate(BaseModel):
    role: str
