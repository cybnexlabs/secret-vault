"""Add secret_logs and versioning tables.

Revision ID: 002_add_secret_logs_and_versioning
Revises: afe63fb39e33
Create Date: 2026-01-28

"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "002_add_secret_logs_and_versioning"
down_revision: str | None = "afe63fb39e33"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Create secret_versions table
    op.create_table(
        "secret_versions",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("secret_id", sa.Integer(), nullable=False),
        sa.Column("version", sa.Integer(), nullable=False),
        sa.Column("encrypted_value", sa.LargeBinary(), nullable=False),
        sa.Column("value_hash", sa.String(64), nullable=False),
        sa.Column(
            "encryption_version", sa.Integer(), nullable=False, server_default="1"
        ),
        sa.Column("created_by", sa.Integer(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column("change_reason", sa.Text(), nullable=True),
        sa.Column(
            "rolled_back_at", sa.DateTime(timezone=True), nullable=True
        ),
        sa.Column("rolled_back_by", sa.Integer(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.ForeignKeyConstraint(["secret_id"], ["secrets.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["created_by"], ["users.id"]),
        sa.ForeignKeyConstraint(["rolled_back_by"], ["users.id"]),
        sa.UniqueConstraint("secret_id", "version", name="uq_secret_version"),
    )
    op.create_index(
        "ix_secret_versions_secret_id", "secret_versions", ["secret_id"]
    )
    op.create_index(
        "ix_secret_versions_created_at", "secret_versions", ["created_at"]
    )

    # Create secret_logs table
    op.create_table(
        "secret_logs",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("secret_id", sa.Integer(), nullable=True),
        sa.Column("secret_name", sa.String(255), nullable=True),
        sa.Column("team_id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=True),
        sa.Column("action", sa.String(50), nullable=False),
        sa.Column("ip_address", sa.String(50), nullable=True),
        sa.Column("user_agent", sa.Text(), nullable=True),
        sa.Column("geo_country", sa.String(100), nullable=True),
        sa.Column("geo_city", sa.String(100), nullable=True),
        sa.Column(
            "compliance_tags",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=True,
        ),
        sa.Column("retention_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column("previous_hash", sa.String(64), nullable=True),
        sa.Column("log_hash", sa.String(64), nullable=False),
        sa.Column("version_before", sa.Integer(), nullable=True),
        sa.Column("version_after", sa.Integer(), nullable=True),
        sa.Column(
            "change_summary",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=True,
        ),
        sa.Column("status", sa.String(50), nullable=False, server_default="success"),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.ForeignKeyConstraint(["secret_id"], ["secrets.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["team_id"], ["teams.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
    )
    op.create_index("ix_secret_logs_secret_id", "secret_logs", ["secret_id"])
    op.create_index(
        "ix_secret_logs_team_created", "secret_logs", ["team_id", "created_at"]
    )
    op.create_index("ix_secret_logs_user_id", "secret_logs", ["user_id"])
    op.create_index("ix_secret_logs_action", "secret_logs", ["action"])
    # GIN index for JSONB compliance_tags (PostgreSQL specific)
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_secret_logs_compliance_tags ON secret_logs USING GIN (compliance_tags)"
    )

    # Create audit_retention_policies table
    op.create_table(
        "audit_retention_policies",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("team_id", sa.Integer(), nullable=False),
        sa.Column("log_type", sa.String(50), nullable=False),
        sa.Column("retention_days", sa.Integer(), nullable=False),
        sa.Column("archive_enabled", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("archive_storage_path", sa.String(500), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.ForeignKeyConstraint(["team_id"], ["teams.id"], ondelete="CASCADE"),
        sa.UniqueConstraint("team_id", "log_type", name="uq_team_log_type"),
    )
    op.create_index(
        "ix_audit_retention_policies_team_id",
        "audit_retention_policies",
        ["team_id"],
    )

    # Add current_version to secrets table
    op.add_column(
        "secrets",
        sa.Column("current_version", sa.Integer(), nullable=False, server_default="1"),
    )


def downgrade() -> None:
    # Remove current_version from secrets table
    op.drop_column("secrets", "current_version")

    # Drop audit_retention_policies table
    op.drop_index("ix_audit_retention_policies_team_id", table_name="audit_retention_policies")
    op.drop_table("audit_retention_policies")

    # Drop secret_logs table
    op.execute("DROP INDEX IF EXISTS ix_secret_logs_compliance_tags")
    op.drop_index("ix_secret_logs_action", table_name="secret_logs")
    op.drop_index("ix_secret_logs_user_id", table_name="secret_logs")
    op.drop_index("ix_secret_logs_team_created", table_name="secret_logs")
    op.drop_index("ix_secret_logs_secret_id", table_name="secret_logs")
    op.drop_table("secret_logs")

    # Drop secret_versions table
    op.drop_index("ix_secret_versions_created_at", table_name="secret_versions")
    op.drop_index("ix_secret_versions_secret_id", table_name="secret_versions")
    op.drop_table("secret_versions")
