from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SecretBase(BaseModel):
    name: str
    key_type: str | None = None
    expires_at: datetime | None = None
    rotation_schedule: str | None = None


class SecretCreate(SecretBase):
    value: str
    team_id: int


class SecretUpdate(BaseModel):
    name: str | None = None
    value: str | None = None
    key_type: str | None = None
    expires_at: datetime | None = None
    rotation_schedule: str | None = None


class SecretResponse(SecretBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    team_id: int
    encryption_version: int
    last_rotated_at: datetime | None = None
    created_by: int | None = None
    created_at: datetime
    updated_at: datetime


class SecretDecrypted(SecretResponse):
    value: str


class SecretRotate(BaseModel):
    new_value: str


class SecretStats(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total_count: int
    active_count: int
    expiring_soon_count: int


class SecretListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    data: list[SecretResponse]
    total: int


class GenerateRandomSecretResponse(BaseModel):
    value: str
    length: int
    entropy_bits: float
