"""add_avatat_url_to_users

Revision ID: afe63fb39e33
Revises: add_avatar_url
Create Date: 2026-01-28 18:31:45.455033

"""
from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "afe63fb39e33"
down_revision: Union[str, None] = "add_avatar_url"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add avatar_url column to users table
    op.add_column(
        "users", sa.Column("avatar_url", sa.String(length=500), nullable=True)
    )


def downgrade() -> None:
    # Remove avatar_url column from users table
    op.drop_column("users", "avatar_url")
