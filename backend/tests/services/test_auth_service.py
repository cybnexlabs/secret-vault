"""Tests for authentication service."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi import HTTPException

from app.config import Settings
from app.core.security import get_password_hash
from app.models.login_attempt import LoginAttempt
from app.models.password_reset_token import PasswordResetToken
from app.models.refresh_token import RefreshToken
from app.models.user import User
from app.services.auth_service import AuthService


class TestAuthServiceRateLimit:
    """Test rate limiting functionality."""

    def test_check_rate_limit_allows_under_limit(self, db_session):
        """Test that rate limit allows requests under the limit."""
        settings = Settings(
            secret_key="test",
            database_url="postgresql://test:test@localhost:5432/test",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
            max_login_attempts=5,
            login_attempt_window_minutes=15,
        )
        service = AuthService(db_session, settings)

        # Add 4 failed attempts (under limit of 5)
        email = "test@example.com"
        ip = "192.168.1.1"
        for _ in range(4):
            attempt = LoginAttempt(email=email, ip_address=ip, success=False)
            db_session.add(attempt)
        db_session.commit()

        # Should not raise an exception
        service.check_rate_limit(email, ip)

    def test_check_rate_limit_blocks_over_limit(self, db_session):
        """Test that rate limit blocks requests over the limit."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
            max_login_attempts=5,
            login_attempt_window_minutes=15,
        )
        service = AuthService(db_session, settings)

        # Add 5 failed attempts (at limit)
        email = "test@example.com"
        ip = "192.168.1.1"
        for _ in range(5):
            attempt = LoginAttempt(email=email, ip_address=ip, success=False)
            db_session.add(attempt)
        db_session.commit()

        # Should raise 429 Too Many Requests
        with pytest.raises(HTTPException) as exc_info:
            service.check_rate_limit(email, ip)

        assert exc_info.value.status_code == 429

    def test_check_rate_limit_ignores_old_attempts(self, db_session):
        """Test that rate limit only counts recent attempts."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
            max_login_attempts=5,
            login_attempt_window_minutes=15,
        )
        service = AuthService(db_session, settings)

        email = "test@example.com"
        ip = "192.168.1.1"

        # Add 5 old failed attempts (outside window)
        old_time = datetime.now(UTC) - timedelta(minutes=20)
        for _ in range(5):
            attempt = LoginAttempt(
                email=email,
                ip_address=ip,
                success=False,
                attempted_at=old_time,
            )
            db_session.add(attempt)
        db_session.commit()

        # Should not raise (old attempts don't count)
        service.check_rate_limit(email, ip)

    def test_check_rate_limit_ignores_successful_attempts(self, db_session):
        """Test that rate limit only counts failed attempts."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
            max_login_attempts=5,
            login_attempt_window_minutes=15,
        )
        service = AuthService(db_session, settings)

        email = "test@example.com"
        ip = "192.168.1.1"

        # Add 5 successful attempts
        for _ in range(5):
            attempt = LoginAttempt(email=email, ip_address=ip, success=True)
            db_session.add(attempt)
        db_session.commit()

        # Should not raise (successful attempts don't count)
        service.check_rate_limit(email, ip)


class TestAuthServiceRegister:
    """Test user registration."""

    def test_register_user_success(self, db_session):
        """Test successful user registration."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        email = "newuser@example.com"
        password = "secure_password_123"

        user, access_token, refresh_token = service.register_user(email, password)

        # Check user was created
        assert user.email == email
        assert user.is_active is True
        assert user.password_hash is not None

        # Check tokens were created
        assert isinstance(access_token, str)
        assert isinstance(refresh_token, str)

        # Verify user in database
        db_user = db_session.query(User).filter(User.email == email).first()
        assert db_user is not None
        assert db_user.id == user.id

    def test_register_duplicate_email(self, db_session):
        """Test that registering duplicate email fails."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        email = "existing@example.com"
        password = "password123"

        # Register first user
        service.register_user(email, password)

        # Try to register again with same email
        with pytest.raises(HTTPException) as exc_info:
            service.register_user(email, password)

        assert exc_info.value.status_code == 400
        assert "already registered" in exc_info.value.detail.lower()

    def test_register_with_username(self, db_session):
        """Test registration with custom username."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        email = "user@example.com"
        password = "password123"
        username = "testuser"

        user, _, _ = service.register_user(email, password, username=username)

        # Check username was set
        assert user.username == username

        # Verify user in database
        db_user = db_session.query(User).filter(User.email == email).first()
        assert db_user.username == username

    def test_register_without_username_generates_default(self, db_session):
        """Test that registration without username generates a default one."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        email = "user@example.com"
        password = "password123"

        user, _, _ = service.register_user(email, password)

        # Check username was generated
        assert user.username is not None
        assert len(user.username) >= 3
        assert len(user.username) <= 20

    def test_register_duplicate_username(self, db_session):
        """Test that registering duplicate username fails."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        username = "uniqueuser"
        email1 = "user1@example.com"
        email2 = "user2@example.com"
        password = "password123"

        # Register first user with username
        service.register_user(email1, password, username=username)

        # Try to register second user with same username
        with pytest.raises(HTTPException) as exc_info:
            service.register_user(email2, password, username=username)

        assert exc_info.value.status_code == 400
        assert "already taken" in exc_info.value.detail.lower()


class TestAuthServiceAuthenticate:
    """Test user authentication."""

    def test_authenticate_user_success(self, db_session):
        """Test successful authentication."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create a user
        email = "user@example.com"
        password = "correct_password"
        user = User(
            email=email,
            password_hash=get_password_hash(password),
            is_active=True,
        )
        db_session.add(user)
        db_session.commit()

        # Authenticate
        auth_user, access_token, refresh_token = service.authenticate_user(
            email, password
        )

        assert auth_user.email == email
        assert isinstance(access_token, str)
        assert isinstance(refresh_token, str)

    def test_authenticate_wrong_password(self, db_session):
        """Test authentication with wrong password."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create a user
        email = "user@example.com"
        password = "correct_password"
        user = User(
            email=email,
            password_hash=get_password_hash(password),
            is_active=True,
        )
        db_session.add(user)
        db_session.commit()

        # Try wrong password
        with pytest.raises(HTTPException) as exc_info:
            service.authenticate_user(email, "wrong_password")

        assert exc_info.value.status_code == 401

    def test_authenticate_nonexistent_user(self, db_session):
        """Test authentication with nonexistent user."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Try to authenticate nonexistent user
        with pytest.raises(HTTPException) as exc_info:
            service.authenticate_user("nonexistent@example.com", "password")

        assert exc_info.value.status_code == 401

    def test_authenticate_inactive_user(self, db_session):
        """Test authentication with inactive user."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create inactive user
        email = "inactive@example.com"
        password = "password"
        user = User(
            email=email,
            password_hash=get_password_hash(password),
            is_active=False,
        )
        db_session.add(user)
        db_session.commit()

        # Try to authenticate
        with pytest.raises(HTTPException) as exc_info:
            service.authenticate_user(email, password)

        assert exc_info.value.status_code == 403


class TestAuthServiceRefreshToken:
    """Test refresh token functionality."""

    def test_refresh_access_token_success(self, db_session):
        """Test successful token refresh."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create user
        user = User(email="user@example.com", is_active=True)
        db_session.add(user)
        db_session.commit()

        # Create valid refresh token
        # Use naive datetime since SQLite doesn't preserve timezone info
        token_str = "valid_refresh_token"
        refresh_token = RefreshToken(
            user_id=user.id,
            token=token_str,
            expires_at=datetime.now(UTC).replace(tzinfo=None) + timedelta(days=7),
        )
        db_session.add(refresh_token)
        db_session.commit()

        # Refresh tokens
        new_access, new_refresh = service.refresh_access_token(token_str)

        assert isinstance(new_access, str)
        assert isinstance(new_refresh, str)
        assert new_refresh != token_str  # Token rotation

        # Old token should be revoked
        db_session.refresh(refresh_token)
        assert refresh_token.revoked is True

    def test_refresh_with_invalid_token(self, db_session):
        """Test refresh with invalid token."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        with pytest.raises(HTTPException) as exc_info:
            service.refresh_access_token("invalid_token")

        assert exc_info.value.status_code == 401

    def test_refresh_with_expired_token(self, db_session):
        """Test refresh with expired token."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create user
        user = User(email="user@example.com", is_active=True)
        db_session.add(user)
        db_session.commit()

        # Create expired refresh token
        # Use naive datetime since SQLite doesn't preserve timezone info
        token_str = "expired_token"
        refresh_token = RefreshToken(
            user_id=user.id,
            token=token_str,
            expires_at=datetime.now(UTC).replace(tzinfo=None)
            - timedelta(days=1),  # Expired
        )
        db_session.add(refresh_token)
        db_session.commit()

        with pytest.raises(HTTPException) as exc_info:
            service.refresh_access_token(token_str)

        assert exc_info.value.status_code == 401

    def test_refresh_with_revoked_token(self, db_session):
        """Test refresh with revoked token."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create user
        user = User(email="user@example.com", is_active=True)
        db_session.add(user)
        db_session.commit()

        # Create revoked refresh token
        token_str = "revoked_token"
        refresh_token = RefreshToken(
            user_id=user.id,
            token=token_str,
            expires_at=datetime.now(UTC) + timedelta(days=7),
            revoked=True,
        )
        db_session.add(refresh_token)
        db_session.commit()

        with pytest.raises(HTTPException) as exc_info:
            service.refresh_access_token(token_str)

        assert exc_info.value.status_code == 401


class TestAuthServicePasswordReset:
    """Test password reset functionality."""

    def test_initiate_password_reset_success(self, db_session):
        """Test initiating password reset for existing user."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create user
        email = "user@example.com"
        user = User(email=email, is_active=True)
        db_session.add(user)
        db_session.commit()

        # Initiate reset
        token = service.initiate_password_reset(email)

        assert token is not None
        assert isinstance(token, str)

        # Verify token in database
        reset_token = (
            db_session.query(PasswordResetToken)
            .filter(PasswordResetToken.token == token)
            .first()
        )
        assert reset_token is not None
        assert reset_token.user_id == user.id

    def test_initiate_password_reset_nonexistent_user(self, db_session):
        """Test initiating password reset for nonexistent user (no enumeration)."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Should not reveal that user doesn't exist
        token = service.initiate_password_reset("nonexistent@example.com")

        assert token is None

    def test_reset_password_success(self, db_session):
        """Test successful password reset."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create user
        user = User(
            email="user@example.com",
            password_hash=get_password_hash("old_password"),
            is_active=True,
        )
        db_session.add(user)
        db_session.commit()

        # Create reset token
        # Use naive datetime since SQLite doesn't preserve timezone info
        token_str = "reset_token"
        reset_token = PasswordResetToken(
            user_id=user.id,
            token=token_str,
            expires_at=datetime.now(UTC).replace(tzinfo=None) + timedelta(hours=1),
        )
        db_session.add(reset_token)
        db_session.commit()

        # Reset password
        new_password = "new_password_123"
        service.reset_password(token_str, new_password)

        # Verify password changed
        db_session.refresh(user)
        from app.core.security import verify_password

        assert verify_password(new_password, user.password_hash)

        # Verify token marked as used
        db_session.refresh(reset_token)
        assert reset_token.used is True

    def test_reset_password_with_invalid_token(self, db_session):
        """Test password reset with invalid token."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        with pytest.raises(HTTPException) as exc_info:
            service.reset_password("invalid_token", "new_password")

        assert exc_info.value.status_code == 400

    def test_reset_password_with_used_token(self, db_session):
        """Test password reset with already used token."""
        settings = Settings(
            secret_key="test",
            database_url="sqlite:///:memory:",
            jwt_secret_key="test",
            github_client_id="test",
            github_client_secret="test",
            github_redirect_uri="http://localhost:3000/callback",
            master_key="0" * 64,
        )
        service = AuthService(db_session, settings)

        # Create user
        user = User(email="user@example.com", is_active=True)
        db_session.add(user)
        db_session.commit()

        # Create used reset token
        token_str = "used_token"
        reset_token = PasswordResetToken(
            user_id=user.id,
            token=token_str,
            expires_at=datetime.now(UTC) + timedelta(hours=1),
            used=True,
        )
        db_session.add(reset_token)
        db_session.commit()

        with pytest.raises(HTTPException) as exc_info:
            service.reset_password(token_str, "new_password")

        assert exc_info.value.status_code == 400
