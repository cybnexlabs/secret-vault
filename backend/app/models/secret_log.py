from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.audit_log import JSONBCompat

if TYPE_CHECKING:
    from app.models.secret import Secret
    from app.models.team import Team
    from app.models.user import User


class SecretLog(Base):
    __tablename__ = "secret_logs"
    __table_args__ = (Index("ix_secret_logs_team_created", "team_id", "created_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    secret_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("secrets.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    secret_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    team_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("teams.id", ondelete="CASCADE"), nullable=False
    )
    user_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=True, index=True
    )
    action: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    ip_address: Mapped[str | None] = mapped_column(String(50), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(Text, nullable=True)
    geo_country: Mapped[str | None] = mapped_column(String(100), nullable=True)
    geo_city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    compliance_tags: Mapped[dict[str, Any] | None] = mapped_column(
        JSONBCompat, nullable=True
    )
    retention_until: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    previous_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    log_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    version_before: Mapped[int | None] = mapped_column(Integer, nullable=True)
    version_after: Mapped[int | None] = mapped_column(Integer, nullable=True)
    change_summary: Mapped[dict[str, Any] | None] = mapped_column(
        JSONBCompat, nullable=True
    )
    status: Mapped[str] = mapped_column(
        String(50), nullable=False, server_default="success"
    )
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # Relationships
    secret: Mapped["Secret | None"] = relationship("Secret", back_populates="logs")
    team: Mapped["Team"] = relationship("Team", back_populates="secret_logs")
    user: Mapped["User | None"] = relationship("User", back_populates="secret_logs")
