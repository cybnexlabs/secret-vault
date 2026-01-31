"""merge heads

Revision ID: 78fd4dc4c297
Revises: b66fc5bed456, c4d5e6f7a8b9
Create Date: 2026-01-30 13:35:01.798232

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '78fd4dc4c297'
down_revision: Union[str, None] = ('b66fc5bed456', 'c4d5e6f7a8b9')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
