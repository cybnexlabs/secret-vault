"""Tests for UserService."""

from datetime import UTC, datetime

import pytest
from fastapi import HTTPException

from app.core.security import get_password_hash, verify_password
from app.models.refresh_token import RefreshToken
from app.models.team import Team
from app.models.user import User
from app.schemas.user import UserProfileUpdate
from app.services.user_service import UserService


@pytest.fixture
def user_service(db_session):
    """Create a UserService instance."""
    return UserService(db_session)


@pytest.fixture
def test_user(db_session):
    """Create a test user."""
    user = User(
        email="test@example.com",
        password_hash=get_password_hash("TestPassword123!"),
        github_username="testuser",
        avatar_url="https://example.com/avatar.jpg",
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


class TestGetUserDetail:
    """Test get_user_detail method."""

    def test_get_existing_user(self, user_service, test_user):
        """Test getting details for existing user."""
        result = user_service.get_user_detail(test_user.id)

        assert result.id == test_user.id
        assert result.email == test_user.email
        assert result.github_username == "testuser"
        assert result.avatar_url == "https://example.com/avatar.jpg"
        assert result.teams_count == 0

    def test_get_nonexistent_user(self, user_service):
        """Test getting details for nonexistent user."""
        with pytest.raises(HTTPException) as exc_info:
            user_service.get_user_detail(99999)

        assert exc_info.value.status_code == 404


class TestUpdateProfile:
    """Test update_profile method."""

    def test_update_github_username(self, user_service, test_user):
        """Test updating github username."""
        update_data = UserProfileUpdate(github_username="newusername")
        result = user_service.update_profile(test_user, update_data)

        assert result.github_username == "newusername"
        assert result.avatar_url == "https://example.com/avatar.jpg"

    def test_update_avatar_url(self, user_service, test_user):
        """Test updating avatar URL."""
        new_avatar = "https://newavatar.com/image.png"
        update_data = UserProfileUpdate(avatar_url=new_avatar)
        result = user_service.update_profile(test_user, update_data)

        assert result.avatar_url == new_avatar
        assert result.github_username == "testuser"

    def test_update_both_fields(self, user_service, test_user):
        """Test updating both fields."""
        update_data = UserProfileUpdate(
            github_username="newuser", avatar_url="https://new.com/avatar.jpg"
        )
        result = user_service.update_profile(test_user, update_data)

        assert result.github_username == "newuser"
        assert result.avatar_url == "https://new.com/avatar.jpg"

    def test_update_with_none_values(self, user_service, test_user):
        """Test updating with None values doesn't change fields."""
        original_username = test_user.github_username
        original_avatar = test_user.avatar_url

        update_data = UserProfileUpdate(github_username=None, avatar_url=None)
        result = user_service.update_profile(test_user, update_data)

        assert result.github_username == original_username
        assert result.avatar_url == original_avatar


class TestChangePassword:
    """Test change_password method."""

    def test_change_password_success(self, user_service, db_session, test_user):
        """Test successful password change."""
        # Create a refresh token
        refresh_token = RefreshToken(
            user_id=test_user.id,
            token="test-token",
            expires_at=datetime(2099, 1, 1, tzinfo=UTC),
        )
        db_session.add(refresh_token)
        db_session.commit()

        user_service.change_password(
            test_user, "TestPassword123!", "NewPassword456!"
        )

        # Verify password was changed
        db_session.refresh(test_user)
        assert verify_password("NewPassword456!", test_user.password_hash)

        # Verify old password doesn't work
        assert not verify_password("TestPassword123!", test_user.password_hash)

        # Verify tokens were revoked
        db_session.refresh(refresh_token)
        assert refresh_token.revoked is True

    def test_change_password_wrong_current(self, user_service, test_user):
        """Test password change with wrong current password."""
        with pytest.raises(HTTPException) as exc_info:
            user_service.change_password(
                test_user, "WrongPassword123!", "NewPassword456!"
            )

        assert exc_info.value.status_code == 401
        assert "incorrect" in exc_info.value.detail.lower()

    def test_change_password_oauth_user(self, user_service, db_session):
        """Test password change for OAuth user without password."""
        oauth_user = User(
            email="oauth@example.com",
            github_id=123456,
            password_hash=None,
            is_active=True,
        )
        db_session.add(oauth_user)
        db_session.commit()

        with pytest.raises(HTTPException) as exc_info:
            user_service.change_password(oauth_user, "anypassword", "newpassword")

        assert exc_info.value.status_code == 400
        assert "not enabled" in exc_info.value.detail.lower()


class TestDeleteAccount:
    """Test delete_account method."""

    def test_delete_account_success(self, user_service, db_session, test_user):
        """Test successful account deletion."""
        # Create a refresh token
        refresh_token = RefreshToken(
            user_id=test_user.id,
            token="test-token",
            expires_at=datetime(2099, 1, 1, tzinfo=UTC),
        )
        db_session.add(refresh_token)
        db_session.commit()

        user_service.delete_account(
            test_user, "TestPassword123!", "DELETE MY ACCOUNT"
        )

        # Verify user is deactivated
        db_session.refresh(test_user)
        assert test_user.is_active is False

        # Verify tokens were revoked
        db_session.refresh(refresh_token)
        assert refresh_token.revoked is True

    def test_delete_account_wrong_password(self, user_service, test_user):
        """Test account deletion with wrong password."""
        with pytest.raises(HTTPException) as exc_info:
            user_service.delete_account(
                test_user, "WrongPassword123!", "DELETE MY ACCOUNT"
            )

        assert exc_info.value.status_code == 401

    def test_delete_account_wrong_confirmation(self, user_service, test_user):
        """Test account deletion with wrong confirmation string."""
        with pytest.raises(HTTPException) as exc_info:
            user_service.delete_account(
                test_user, "TestPassword123!", "DELETE MY ACCOUNT PLEASE"
            )

        assert exc_info.value.status_code == 400
        assert "confirmation" in exc_info.value.detail.lower()

    def test_delete_account_blocks_if_owns_teams(
        self, user_service, db_session, test_user
    ):
        """Test that deletion is blocked if user owns teams."""
        # Create a team owned by the user
        team = Team(
            name="Test Team",
            owner_id=test_user.id,
        )
        db_session.add(team)
        db_session.commit()

        with pytest.raises(HTTPException) as exc_info:
            user_service.delete_account(
                test_user, "TestPassword123!", "DELETE MY ACCOUNT"
            )

        assert exc_info.value.status_code == 400
        assert "own" in exc_info.value.detail.lower()

        # Verify user is still active
        db_session.refresh(test_user)
        assert test_user.is_active is True

    def test_delete_account_oauth_user(self, user_service, db_session):
        """Test account deletion for OAuth user without password."""
        oauth_user = User(
            email="oauth@example.com",
            github_id=123456,
            password_hash=None,
            is_active=True,
        )
        db_session.add(oauth_user)
        db_session.commit()

        with pytest.raises(HTTPException) as exc_info:
            user_service.delete_account(oauth_user, "anypassword", "DELETE MY ACCOUNT")

        assert exc_info.value.status_code == 400
        assert "not enabled" in exc_info.value.detail.lower()
