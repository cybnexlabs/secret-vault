"""Tests for API dependencies."""

import pytest
from fastapi import HTTPException
from jose import jwt

from app.api.deps import get_current_active_user, get_current_user
from app.config import get_settings
from app.models.user import User

settings = get_settings()


class TestGetCurrentUser:
    """Test get_current_user dependency."""

    def test_get_current_user_no_token(self, db_session):
        """Test that missing token raises 401."""
        with pytest.raises(HTTPException) as exc_info:
            get_current_user(db=db_session, token=None, settings=settings)

        assert exc_info.value.status_code == 401
        assert "Could not validate credentials" in exc_info.value.detail

    def test_get_current_user_invalid_token(self, db_session):
        """Test that invalid token raises 401."""
        invalid_token = "invalid.jwt.token"

        with pytest.raises(HTTPException) as exc_info:
            get_current_user(db=db_session, token=invalid_token, settings=settings)

        assert exc_info.value.status_code == 401
        assert "Could not validate credentials" in exc_info.value.detail

    def test_get_current_user_token_without_sub(self, db_session):
        """Test that token without 'sub' claim raises 401."""
        # Create a token without 'sub' claim
        token = jwt.encode(
            {"some": "data"}, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
        )

        with pytest.raises(HTTPException) as exc_info:
            get_current_user(db=db_session, token=token, settings=settings)

        assert exc_info.value.status_code == 401
        assert "Could not validate credentials" in exc_info.value.detail

    def test_get_current_user_nonexistent_user(self, db_session):
        """Test that token with nonexistent user ID raises 401."""
        # Create a token with non-existent user ID
        token = jwt.encode(
            {"sub": "99999"}, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
        )

        with pytest.raises(HTTPException) as exc_info:
            get_current_user(db=db_session, token=token, settings=settings)

        assert exc_info.value.status_code == 401
        assert "Could not validate credentials" in exc_info.value.detail

    def test_get_current_user_success(self, db_session):
        """Test successful user retrieval."""
        # Create a user
        user = User(email="test@example.com", is_active=True)
        db_session.add(user)
        db_session.commit()

        # Create a valid token
        token = jwt.encode(
            {"sub": str(user.id)},
            settings.jwt_secret_key,
            algorithm=settings.jwt_algorithm,
        )

        # Get user
        result = get_current_user(db=db_session, token=token, settings=settings)

        assert result.id == user.id
        assert result.email == user.email


class TestGetCurrentActiveUser:
    """Test get_current_active_user dependency."""

    def test_get_current_active_user_inactive(self):
        """Test that inactive user raises 400."""
        # Create an inactive user
        inactive_user = User(email="inactive@example.com", is_active=False)

        with pytest.raises(HTTPException) as exc_info:
            get_current_active_user(current_user=inactive_user)

        assert exc_info.value.status_code == 400
        assert "Inactive user" in exc_info.value.detail

    def test_get_current_active_user_success(self):
        """Test successful active user retrieval."""
        # Create an active user
        active_user = User(email="active@example.com", is_active=True)

        result = get_current_active_user(current_user=active_user)

        assert result.id == active_user.id
        assert result.is_active is True
