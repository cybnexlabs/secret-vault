"""Tests for authentication endpoints."""

from fastapi import status

from app.core.security import get_password_hash
from app.models.user import User


class TestRegisterEndpoint:
    """Test user registration endpoint."""

    def test_register_new_user(self, client, db_session):
        """Test registering a new user."""
        response = client.post(
            "/api/v1/auth/register",
            json={
                "email": "newuser@example.com",
                "password": "SecurePassword123!",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"

        # Verify refresh token is set as cookie
        assert "refresh_token" in response.cookies

        # Verify user created in database
        user = (
            db_session.query(User).filter(User.email == "newuser@example.com").first()
        )
        assert user is not None
        assert user.is_active is True

    def test_register_duplicate_email(self, client, db_session):
        """Test that registering with existing email fails."""
        email = "existing@example.com"

        # Create existing user
        user = User(
            email=email,
            password_hash=get_password_hash("Password123!"),
            is_active=True,
        )
        db_session.add(user)
        db_session.commit()

        # Try to register with same email
        response = client.post(
            "/api/v1/auth/register",
            json={"email": email, "password": "NewPassword123!"},
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_invalid_email(self, client):
        """Test registering with invalid email format."""
        response = client.post(
            "/api/v1/auth/register",
            json={"email": "not-an-email", "password": "password123"},
        )

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


class TestLoginEndpoint:
    """Test user login endpoint."""

    def test_login_success(self, client, db_session):
        """Test successful login."""
        email = "user@example.com"
        password = "CorrectPassword123!"

        # Create user
        user = User(
            email=email,
            password_hash=get_password_hash(password),
            is_active=True,
        )
        db_session.add(user)
        db_session.commit()

        # Login
        response = client.post(
            "/api/v1/auth/login",
            json={"email": email, "password": password},
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        # refresh_token should NOT be in response body (security best practice)
        assert "refresh_token" not in data

        # Verify refresh token is set as httpOnly cookie only
        assert "refresh_token" in response.cookies

    def test_login_wrong_password(self, client, db_session):
        """Test login with wrong password."""
        email = "user@example.com"
        password = "CorrectPassword123!"

        # Create user
        user = User(
            email=email,
            password_hash=get_password_hash(password),
            is_active=True,
        )
        db_session.add(user)
        db_session.commit()

        # Try to login with wrong password
        response = client.post(
            "/api/v1/auth/login",
            json={"email": email, "password": "WrongPassword123!"},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_login_nonexistent_user(self, client):
        """Test login with nonexistent user."""
        response = client.post(
            "/api/v1/auth/login",
            json={"email": "nonexistent@example.com", "password": "Password123!"},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_login_inactive_user(self, client, db_session):
        """Test login with inactive user account."""
        email = "inactive@example.com"
        password = "Password123!"

        # Create inactive user
        user = User(
            email=email,
            password_hash=get_password_hash(password),
            is_active=False,
        )
        db_session.add(user)
        db_session.commit()

        # Try to login
        response = client.post(
            "/api/v1/auth/login",
            json={"email": email, "password": password},
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN


class TestRefreshTokenEndpoint:
    """Test refresh token endpoint."""

    def test_refresh_token_success(self, client, db_session):
        """Test successful token refresh."""
        # First, register a user
        response = client.post(
            "/api/v1/auth/register",
            json={"email": "user@example.com", "password": "Password123!"},
        )
        refresh_token = response.cookies.get("refresh_token")

        # Refresh the token using cookie
        response = client.post(
            "/api/v1/auth/refresh",
            json={},
            cookies={"refresh_token": refresh_token},
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "access_token" in data
        # refresh_token should NOT be in response body (security best practice)
        assert "refresh_token" not in data

        # New refresh token should be set as httpOnly cookie
        new_refresh_token = response.cookies.get("refresh_token")
        assert new_refresh_token is not None
        assert new_refresh_token != refresh_token

    def test_refresh_invalid_token(self, client):
        """Test refresh with invalid token."""
        response = client.post(
            "/api/v1/auth/refresh",
            json={},
            cookies={"refresh_token": "invalid_token"},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_refresh_reused_token(self, client, db_session):
        """Test that reusing a refresh token fails (token rotation)."""
        # Register a user
        response = client.post(
            "/api/v1/auth/register",
            json={"email": "user@example.com", "password": "Password123!"},
        )
        refresh_token = response.cookies.get("refresh_token")

        # Refresh once (this revokes the old token)
        client.post(
            "/api/v1/auth/refresh",
            json={},
            cookies={"refresh_token": refresh_token},
        )

        # Try to use the old token again
        response = client.post(
            "/api/v1/auth/refresh",
            json={},
            cookies={"refresh_token": refresh_token},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestLogoutEndpoint:
    """Test logout endpoint."""

    def test_logout_success(self, client, db_session):
        """Test successful logout."""
        # Register and get tokens
        response = client.post(
            "/api/v1/auth/register",
            json={"email": "user@example.com", "password": "Password123!"},
        )
        access_token = response.json()["access_token"]
        refresh_token = response.cookies.get("refresh_token")

        # Logout with access token in header
        response = client.post(
            "/api/v1/auth/logout",
            headers={"Authorization": f"Bearer {access_token}"},
        )

        assert response.status_code == status.HTTP_200_OK

        # Try to use the refresh token after logout
        response = client.post(
            "/api/v1/auth/refresh",
            json={},
            cookies={"refresh_token": refresh_token},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestForgotPasswordEndpoint:
    """Test forgot password endpoint."""

    def test_forgot_password_existing_user(self, client, db_session):
        """Test forgot password for existing user."""
        email = "user@example.com"

        # Create user
        user = User(email=email, is_active=True)
        db_session.add(user)
        db_session.commit()

        # Request password reset
        response = client.post(
            "/api/v1/auth/forgot-password",
            json={"email": email},
        )

        assert response.status_code == status.HTTP_200_OK

    def test_forgot_password_nonexistent_user(self, client):
        """Test forgot password for nonexistent user (no enumeration)."""
        # Should return success even for nonexistent user (prevent enumeration)
        response = client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "nonexistent@example.com"},
        )

        # Should still return 200 to prevent email enumeration
        assert response.status_code == status.HTTP_200_OK
