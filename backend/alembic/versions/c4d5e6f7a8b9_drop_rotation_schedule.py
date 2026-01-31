"""Drop rotation_schedule column from secrets.

Revision ID: c4d5e6f7a8b9
Revises: b3c4d5e6f7a8
Create Date: 2026-01-30

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "c4d5e6f7a8b9"
down_revision: str | None = "b3c4d5e6f7a8"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.drop_column("secrets", "rotation_schedule")


def downgrade() -> None:
    op.add_column(
        "secrets",
        sa.Column("rotation_schedule", sa.String(50), nullable=True),
    )
