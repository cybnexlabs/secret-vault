"""Tests for user management endpoints."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi import status

from app.core.security import create_access_token, get_password_hash
from app.models.refresh_token import RefreshToken
from app.models.team import Team
from app.models.user import User


@pytest.fixture
def authenticated_user(db_session):
    """Create an authenticated user for testing."""
    user = User(
        email="testuser@example.com",
        password_hash=get_password_hash("TestPassword123!"),
        github_username="testuser",
        avatar_url="https://example.com/avatar.jpg",
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def auth_headers(authenticated_user):
    """Create authentication headers for test user."""
    access_token = create_access_token(subject=authenticated_user.id)
    return {"Authorization": f"Bearer {access_token}"}


class TestGetCurrentUser:
    """Test GET /api/v1/users/me endpoint."""

    def test_get_current_user_success(self, client, authenticated_user, auth_headers):
        """Test getting current user profile successfully."""
        response = client.get("/api/v1/users/me", headers=auth_headers)

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == authenticated_user.id
        assert data["email"] == authenticated_user.email
        assert data["github_username"] == "testuser"
        assert data["avatar_url"] == "https://example.com/avatar.jpg"
        assert data["teams_count"] == 0
        assert data["is_active"] is True

    def test_get_current_user_unauthenticated(self, client):
        """Test getting current user without authentication."""
        response = client.get("/api/v1/users/me")

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestUpdateProfile:
    """Test PUT /api/v1/users/me endpoint."""

    def test_update_github_username(self, client, authenticated_user, auth_headers):
        """Test updating github username."""
        response = client.put(
            "/api/v1/users/me",
            headers=auth_headers,
            json={"github_username": "newusername"},
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["github_username"] == "newusername"
        assert data["avatar_url"] == "https://example.com/avatar.jpg"

    def test_update_avatar_url_valid(self, client, authenticated_user, auth_headers):
        """Test updating avatar URL with valid URL."""
        new_avatar = "https://newavatar.com/image.png"
        response = client.put(
            "/api/v1/users/me",
            headers=auth_headers,
            json={"avatar_url": new_avatar},
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["avatar_url"] == new_avatar

    def test_update_both_fields(self, client, authenticated_user, auth_headers):
        """Test updating both github_username and avatar_url."""
        response = client.put(
            "/api/v1/users/me",
            headers=auth_headers,
            json={
                "github_username": "newuser",
                "avatar_url": "https://example.com/new.jpg",
            },
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["github_username"] == "newuser"
        assert data["avatar_url"] == "https://example.com/new.jpg"

    def test_update_profile_unauthenticated(self, client):
        """Test updating profile without authentication."""
        response = client.put(
            "/api/v1/users/me",
            json={"github_username": "newuser"},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestChangePassword:
    """Test PUT /api/v1/users/me/password endpoint."""

    def test_change_password_success(
        self, client, db_session, authenticated_user, auth_headers
    ):
        """Test successful password change."""
        # Create a refresh token
        refresh_token = RefreshToken(
            user_id=authenticated_user.id,
            token="test-refresh-token",
            expires_at=datetime(2099, 1, 1, tzinfo=UTC),
        )
        db_session.add(refresh_token)
        db_session.commit()

        response = client.put(
            "/api/v1/users/me/password",
            headers=auth_headers,
            json={
                "current_password": "TestPassword123!",
                "new_password": "NewSecurePassword456!",
            },
        )

        assert response.status_code == status.HTTP_204_NO_CONTENT

        # Verify refresh token was revoked
        db_session.refresh(refresh_token)
        assert refresh_token.revoked is True

    def test_change_password_wrong_current(
        self, client, authenticated_user, auth_headers
    ):
        """Test password change with incorrect current password."""
        response = client.put(
            "/api/v1/users/me/password",
            headers=auth_headers,
            json={
                "current_password": "WrongPassword123!",
                "new_password": "NewSecurePassword456!",
            },
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED
        assert "incorrect" in response.json()["detail"].lower()

    def test_change_password_unauthenticated(self, client):
        """Test password change without authentication."""
        response = client.put(
            "/api/v1/users/me/password",
            json={
                "current_password": "TestPassword123!",
                "new_password": "NewSecurePassword456!",
            },
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_change_password_oauth_user(self, client, db_session, auth_headers):
        """Test password change for OAuth user (no password_hash)."""
        # Create OAuth user without password
        oauth_user = User(
            email="oauth@example.com",
            github_id=123456,
            password_hash=None,
            is_active=True,
        )
        db_session.add(oauth_user)
        db_session.commit()

        # Create token for OAuth user
        access_token = create_access_token(subject=oauth_user.id)
        oauth_headers = {"Authorization": f"Bearer {access_token}"}

        response = client.put(
            "/api/v1/users/me/password",
            headers=oauth_headers,
            json={
                "current_password": "anypassword",
                "new_password": "NewSecurePassword456!",
            },
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "not enabled" in response.json()["detail"].lower()


class TestDeleteAccount:
    """Test DELETE /api/v1/users/me endpoint."""

    def test_delete_account_success(
        self, client, db_session, authenticated_user, auth_headers
    ):
        """Test successful account deletion."""
        # Create a refresh token
        refresh_token = RefreshToken(
            user_id=authenticated_user.id,
            token="test-refresh-token",
            expires_at=datetime(2099, 1, 1, tzinfo=UTC),
        )
        db_session.add(refresh_token)
        db_session.commit()

        response = client.request(
            "DELETE",
            "/api/v1/users/me",
            headers=auth_headers,
            json={
                "password": "TestPassword123!",
                "confirmation": "DELETE MY ACCOUNT",
            },
        )

        assert response.status_code == status.HTTP_204_NO_CONTENT

        # Verify user is deactivated
        db_session.refresh(authenticated_user)
        assert authenticated_user.is_active is False

        # Verify refresh token was revoked
        db_session.refresh(refresh_token)
        assert refresh_token.revoked is True

    def test_delete_account_wrong_password(
        self, client, authenticated_user, auth_headers
    ):
        """Test account deletion with wrong password."""
        response = client.request(
            "DELETE",
            "/api/v1/users/me",
            headers=auth_headers,
            json={
                "password": "WrongPassword123!",
                "confirmation": "DELETE MY ACCOUNT",
            },
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_delete_account_wrong_confirmation(
        self, client, authenticated_user, auth_headers
    ):
        """Test account deletion with wrong confirmation string."""
        response = client.request(
            "DELETE",
            "/api/v1/users/me",
            headers=auth_headers,
            json={
                "password": "TestPassword123!",
                "confirmation": "DELETE MY ACCOUNT PLEASE",
            },
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "confirmation" in response.json()["detail"].lower()

    def test_delete_account_blocks_if_owns_teams(
        self, client, db_session, authenticated_user, auth_headers
    ):
        """Test that account deletion is blocked if user owns teams."""
        # Create a team owned by the user
        team = Team(
            name="Test Team",
            owner_id=authenticated_user.id,
        )
        db_session.add(team)
        db_session.commit()

        response = client.request(
            "DELETE",
            "/api/v1/users/me",
            headers=auth_headers,
            json={
                "password": "TestPassword123!",
                "confirmation": "DELETE MY ACCOUNT",
            },
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "own" in response.json()["detail"].lower()

        # Verify user is still active
        db_session.refresh(authenticated_user)
        assert authenticated_user.is_active is True

    def test_deleted_user_cannot_login(
        self, client, db_session, authenticated_user, auth_headers
    ):
        """Test that deleted user cannot login."""
        # Delete the account
        client.request(
            "DELETE",
            "/api/v1/users/me",
            headers=auth_headers,
            json={
                "password": "TestPassword123!",
                "confirmation": "DELETE MY ACCOUNT",
            },
        )

        # Try to login
        response = client.post(
            "/api/v1/auth/login",
            json={
                "email": authenticated_user.email,
                "password": "TestPassword123!",
            },
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "inactive" in response.json()["detail"].lower()

    def test_delete_account_unauthenticated(self, client):
        """Test account deletion without authentication."""
        response = client.request(
            "DELETE",
            "/api/v1/users/me",
            json={
                "password": "TestPassword123!",
                "confirmation": "DELETE MY ACCOUNT",
            },
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED
