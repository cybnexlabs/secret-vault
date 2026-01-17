#!/usr/bin/env python3
"""
Database seeder for local development.

Creates sample data:
- 1 admin user (admin@secretvault.local / admin123)
- 1 team ("Development Team")
- 5 sample secrets

Usage:
    # From backend directory
    python alembic/seed.py

    # Or via Docker
    docker compose exec api python alembic/seed.py
"""

import sys
from pathlib import Path


def seed_database() -> None:
    """Seed the database with sample data."""
    # Add backend to path for imports
    sys.path.insert(0, str(Path(__file__).parent.parent))

    from sqlalchemy import create_engine, select
    from sqlalchemy.orm import Session

    from app.config import get_settings
    from app.core.encryption import vault_crypto
    from app.core.security import get_password_hash
    from app.models import AuditLog, Secret, Team, TeamMember, User

    settings = get_settings()
    engine = create_engine(str(settings.database_url))

    with Session(engine) as session:
        # Check if already seeded
        existing_user = session.execute(
            select(User).where(User.email == "admin@secretvault.local")
        ).scalar_one_or_none()

        if existing_user:
            print("Database already seeded. Skipping...")
            return

        print("Seeding database...")

        # Create admin user
        admin_user = User(
            email="admin@secretvault.local",
            password_hash=get_password_hash("admin123"),
            is_active=True,
        )
        session.add(admin_user)
        session.flush()  # Get the user ID
        print(f"  Created user: {admin_user.email}")

        # Create team
        team = Team(
            name="Development Team",
            owner_id=admin_user.id,
            plan="free",
        )
        session.add(team)
        session.flush()
        print(f"  Created team: {team.name}")

        # Add admin as team member with admin role
        team_member = TeamMember(
            team_id=team.id,
            user_id=admin_user.id,
            role="admin",
        )
        session.add(team_member)
        session.flush()
        print(f"  Added {admin_user.email} as team admin")

        # Create sample secrets
        sample_secrets = [
            ("DATABASE_URL", "postgresql://user:pass@localhost:5432/mydb"),
            ("API_KEY", "sk-test-1234567890abcdef"),
            ("JWT_SECRET", "super-secret-jwt-key-for-development"),
            ("AWS_ACCESS_KEY_ID", "AKIAIOSFODNN7EXAMPLE"),
            ("GITHUB_TOKEN", "ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"),
        ]

        master_key = settings.master_key_bytes

        for name, value in sample_secrets:
            encrypted_value = vault_crypto.encrypt_secret(value, master_key)
            secret = Secret(
                team_id=team.id,
                name=name,
                encrypted_value=encrypted_value,
                encryption_version=1,
                created_by=admin_user.id,
            )
            session.add(secret)
            print(f"  Created secret: {name}")

        # Create audit log entry for seeding
        audit_log = AuditLog(
            team_id=team.id,
            action="database.seeded",
            resource_type="system",
            user_id=admin_user.id,
            status="success",
            details={"secrets_created": len(sample_secrets)},
        )
        session.add(audit_log)

        session.commit()
        print("\nDatabase seeded successfully!")
        print("\nLogin credentials:")
        print("  Email: admin@secretvault.local")
        print("  Password: admin123")


if __name__ == "__main__":
    seed_database()
