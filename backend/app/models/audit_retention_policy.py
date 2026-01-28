from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.team import Team


class AuditRetentionPolicy(Base, TimestampMixin):
    __tablename__ = "audit_retention_policies"
    __table_args__ = (UniqueConstraint("team_id", "log_type", name="uq_team_log_type"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    team_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("teams.id", ondelete="CASCADE"), nullable=False, index=True
    )
    log_type: Mapped[str] = mapped_column(String(50), nullable=False)
    retention_days: Mapped[int] = mapped_column(Integer, nullable=False)
    archive_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    archive_storage_path: Mapped[str | None] = mapped_column(String(500), nullable=True)

    # Relationships
    team: Mapped["Team"] = relationship("Team", back_populates="retention_policies")
