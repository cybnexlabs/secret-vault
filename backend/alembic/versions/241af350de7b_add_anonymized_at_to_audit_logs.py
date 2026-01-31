"""add anonymized_at to audit_logs

Revision ID: 241af350de7b
Revises: 78fd4dc4c297
Create Date: 2026-01-31 20:06:51.313050

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '241af350de7b'
down_revision: Union[str, None] = '78fd4dc4c297'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add anonymized_at column to audit_logs table
    op.add_column('audit_logs', sa.Column('anonymized_at', sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    # Remove anonymized_at column from audit_logs table
    op.drop_column('audit_logs', 'anonymized_at')
