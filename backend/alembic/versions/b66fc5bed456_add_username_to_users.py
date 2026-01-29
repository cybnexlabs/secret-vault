"""add_username_to_users

Revision ID: b66fc5bed456
Revises: b3c4d5e6f7a8
Create Date: 2026-01-28 22:01:00.000000

"""
from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "b66fc5bed456"
down_revision: Union[str, None] = "b3c4d5e6f7a8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add username column to users table
    op.add_column(
        "users", sa.Column("username", sa.String(length=20), nullable=True)
    )
    # Add unique constraint to username
    op.create_index(op.f("ix_users_username"), "users", ["username"], unique=True)


def downgrade() -> None:
    # Remove unique index on username
    op.drop_index(op.f("ix_users_username"), table_name="users")
    # Remove username column from users table
    op.drop_column("users", "username")
