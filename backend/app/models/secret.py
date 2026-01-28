from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    LargeBinary,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.secret_log import SecretLog
    from app.models.secret_permission import SecretPermission
    from app.models.secret_version import SecretVersion
    from app.models.team import Team
    from app.models.user import User


class Secret(Base, TimestampMixin):
    __tablename__ = "secrets"
    __table_args__ = (UniqueConstraint("team_id", "name", name="uq_team_secret_name"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    team_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("teams.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    encrypted_value: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    encryption_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    key_type: Mapped[str | None] = mapped_column(String(50), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    rotation_schedule: Mapped[str | None] = mapped_column(String(50), nullable=True)
    last_rotated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_by: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=True
    )
    current_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    # Relationships
    team: Mapped["Team"] = relationship("Team", back_populates="secrets")
    created_by_user: Mapped["User | None"] = relationship(
        "User", back_populates="created_secrets"
    )
    permissions: Mapped[list["SecretPermission"]] = relationship(
        "SecretPermission", back_populates="secret", cascade="all, delete-orphan"
    )
    versions: Mapped[list["SecretVersion"]] = relationship(
        "SecretVersion", back_populates="secret", cascade="all, delete-orphan"
    )
    logs: Mapped[list["SecretLog"]] = relationship(
        "SecretLog", back_populates="secret"
    )
