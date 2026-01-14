from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.secret import Secret
    from app.models.team_member import TeamMember


class SecretPermission(Base):
    __tablename__ = "secret_permissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    secret_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("secrets.id", ondelete="CASCADE"), nullable=False
    )
    team_member_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("team_members.id"), nullable=False
    )
    can_read: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    can_write: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    can_rotate: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # Relationships
    secret: Mapped["Secret"] = relationship("Secret", back_populates="permissions")
    team_member: Mapped["TeamMember"] = relationship(
        "TeamMember", back_populates="secret_permissions"
    )
