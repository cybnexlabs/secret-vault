from datetime import UTC, datetime, timedelta

from pydantic import BaseModel, ConfigDict, computed_field


class SecretBase(BaseModel):
    name: str
    key_type: str | None = None
    expires_at: datetime | None = None


class SecretCreate(SecretBase):
    value: str
    team_id: int


class SecretUpdate(BaseModel):
    name: str | None = None
    value: str | None = None
    key_type: str | None = None
    expires_at: datetime | None = None


class SecretResponse(SecretBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    team_id: int
    encryption_version: int
    last_rotated_at: datetime | None = None
    created_by: int | None = None
    created_at: datetime
    updated_at: datetime

    @computed_field  # type: ignore[misc]
    @property
    def expires_in_days(self) -> int | None:
        if self.expires_at is None:
            return None
        expires_at = (
            self.expires_at
            if self.expires_at.tzinfo
            else self.expires_at.replace(tzinfo=UTC)
        )
        delta = expires_at - datetime.now(UTC)
        return max(delta.days, 0)

    @computed_field  # type: ignore[misc]
    @property
    def status(self) -> str:
        if self.expires_at is None:
            return "active"
        expires_at = (
            self.expires_at
            if self.expires_at.tzinfo
            else self.expires_at.replace(tzinfo=UTC)
        )
        now = datetime.now(UTC)
        if expires_at < now:
            return "expired"
        if expires_at <= now + timedelta(days=7):
            return "expiring-soon"
        return "active"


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
