"""add_description_to_teams

Revision ID: 7732c362ea9b
Revises: 51bfdb85bf55
Create Date: 2026-01-26 21:00:42.122299

"""
from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "7732c362ea9b"
down_revision: Union[str, None] = "51bfdb85bf55"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add description column to teams table
    op.add_column(
        "teams", sa.Column("description", sa.String(length=500), nullable=True)
    )


def downgrade() -> None:
    # Remove description column from teams table
    op.drop_column("teams", "description")
