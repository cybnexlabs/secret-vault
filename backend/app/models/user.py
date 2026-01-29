from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.audit_log import AuditLog
    from app.models.password_reset_token import PasswordResetToken
    from app.models.refresh_token import RefreshToken
    from app.models.secret import Secret
    from app.models.secret_log import SecretLog
    from app.models.secret_version import SecretVersion
    from app.models.team import Team
    from app.models.team_member import TeamMember


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False, index=True
    )
    username: Mapped[str | None] = mapped_column(
        String(20), unique=True, nullable=True, index=True
    )
    github_id: Mapped[int | None] = mapped_column(Integer, unique=True, nullable=True)
    github_username: Mapped[str | None] = mapped_column(String(255), nullable=True)
    avatar_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Relationships
    owned_teams: Mapped[list["Team"]] = relationship(
        "Team", back_populates="owner", foreign_keys="Team.owner_id"
    )
    team_memberships: Mapped[list["TeamMember"]] = relationship(
        "TeamMember", back_populates="user"
    )
    created_secrets: Mapped[list["Secret"]] = relationship(
        "Secret", back_populates="created_by_user"
    )
    audit_logs: Mapped[list["AuditLog"]] = relationship(
        "AuditLog", back_populates="user"
    )
    refresh_tokens: Mapped[list["RefreshToken"]] = relationship(
        "RefreshToken", back_populates="user", cascade="all, delete-orphan"
    )
    password_reset_tokens: Mapped[list["PasswordResetToken"]] = relationship(
        "PasswordResetToken", back_populates="user", cascade="all, delete-orphan"
    )
    created_secret_versions: Mapped[list["SecretVersion"]] = relationship(
        "SecretVersion",
        back_populates="created_by_user",
        foreign_keys="SecretVersion.created_by",
    )
    secret_logs: Mapped[list["SecretLog"]] = relationship(
        "SecretLog", back_populates="user"
    )
