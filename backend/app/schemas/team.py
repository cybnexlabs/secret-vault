from datetime import datetime
from enum import Enum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    SerializerFunctionWrapHandler,
    model_serializer,
)

from app.schemas.user import UserResponse


class TeamPlan(str, Enum):
    FREE = "free"
    PRO = "pro"
    ENTERPRISE = "enterprise"


class TeamRole(str, Enum):
    ADMIN = "admin"
    DEVELOPER = "developer"
    VIEWER = "viewer"


class TeamMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    team_id: int
    user_id: int
    role: str
    created_at: datetime
    user: UserResponse | None = None

    @model_serializer(mode="wrap")
    def serialize_with_joined_at(
        self, handler: SerializerFunctionWrapHandler
    ) -> dict[str, object]:
        """Add joined_at alias for frontend compatibility."""
        data: dict[str, object] = handler(self)
        data["joined_at"] = data["created_at"]
        return data


class TeamBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: str | None = Field(None, max_length=500)


class TeamCreate(TeamBase):
    pass


class TeamUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = Field(None, max_length=500)
    plan: TeamPlan | None = None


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
    role: TeamRole = TeamRole.DEVELOPER


class TeamMemberUpdate(BaseModel):
    role: TeamRole


class TeamStats(BaseModel):
    """Team statistics response."""

    model_config = ConfigDict(from_attributes=True)

    members_count: int
    secrets_count: int
    api_requests_count: int = 0  # Placeholder for future implementation
