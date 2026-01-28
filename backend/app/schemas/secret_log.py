from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class SecretLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    secret_id: int | None
    secret_name: str | None
    team_id: int
    user_id: int | None
    action: str
    ip_address: str | None
    user_agent: str | None
    geo_country: str | None
    geo_city: str | None
    compliance_tags: dict[str, Any] | None
    retention_until: datetime | None
    previous_hash: str | None
    log_hash: str
    version_before: int | None
    version_after: int | None
    change_summary: dict[str, Any] | None
    status: str
    error_message: str | None
    created_at: datetime


class SecretVersionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    secret_id: int
    version: int
    value_hash: str
    encryption_version: int
    created_by: int | None
    created_at: datetime
    change_reason: str | None
    rolled_back_at: datetime | None
    rolled_back_by: int | None


class SecretRollback(BaseModel):
    version: int
    reason: str | None = None


class SecretLogExportFormat(BaseModel):
    format: str = "json"  # json, csv, siem
