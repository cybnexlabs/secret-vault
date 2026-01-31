from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class AuditLogBase(BaseModel):
    action: str
    resource_type: str | None = None
    resource_id: int | None = None
    ip_address: str | None = None
    user_agent: str | None = None
    status: str | None = None
    details: dict[str, Any] | None = None


class AuditLogCreate(AuditLogBase):
    team_id: int
    user_id: int | None = None


class AuditLogResponse(AuditLogBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    team_id: int
    team_name: str | None = None
    user_id: int | None = None
    created_at: datetime


class AuditLogListResponse(BaseModel):
    data: list[AuditLogResponse]
    total: int
