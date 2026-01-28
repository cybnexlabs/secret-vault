"""Tests for User model."""

import pytest
from sqlalchemy.exc import IntegrityError

from app.core.security import get_password_hash
from app.models.user import User


class TestUserModel:
    """Test User model."""

    def test_create_user(self, db_session):
        """Test creating a user."""
        user = User(
            email="test@example.com",
            password_hash=get_password_hash("password"),
            is_active=True,
        )
        db_session.add(user)
        db_session.commit()

        assert user.id is not None
        assert user.email == "test@example.com"
        assert user.is_active is True
        assert user.created_at is not None

    def test_user_email_unique(self, db_session):
        """Test that user email must be unique."""
        email = "unique@example.com"

        # Create first user
        user1 = User(email=email, is_active=True)
        db_session.add(user1)
        db_session.commit()

        # Try to create second user with same email
        user2 = User(email=email, is_active=True)
        db_session.add(user2)

        with pytest.raises(IntegrityError):
            db_session.commit()

    def test_user_defaults(self, db_session):
        """Test user default values."""
        user = User(email="user@example.com")
        db_session.add(user)
        db_session.commit()

        assert user.is_active is True  # Default is True
        assert user.github_id is None
        assert user.avatar_url is None

    def test_user_with_github_oauth(self, db_session):
        """Test creating user with GitHub OAuth."""
        user = User(
            email="github@example.com",
            github_id="12345",
            avatar_url="https://avatars.githubusercontent.com/u/12345",
            is_active=True,
        )
        db_session.add(user)
        db_session.commit()

        assert user.github_id == "12345"
        assert user.avatar_url is not None
        assert user.password_hash is None  # OAuth users may not have password

    def test_user_query_by_email(self, db_session):
        """Test querying user by email."""
        email = "query@example.com"
        user = User(email=email, is_active=True)
        db_session.add(user)
        db_session.commit()

        # Query by email
        found_user = db_session.query(User).filter(User.email == email).first()
        assert found_user is not None
        assert found_user.id == user.id
