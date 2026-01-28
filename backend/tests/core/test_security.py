"""Tests for security module."""

from datetime import UTC, datetime, timedelta

import pytest
from jose import jwt

from app.config import get_settings
from app.core.security import (
    create_access_token,
    create_password_reset_expiration,
    create_password_reset_token,
    create_refresh_token,
    create_refresh_token_expiration,
    decode_token,
    get_password_hash,
    verify_password,
)

settings = get_settings()


class TestPasswordHashing:
    """Test password hashing and verification."""

    def test_hash_password(self):
        """Test that password hashing works."""
        password = "test_password_123"
        hashed = get_password_hash(password)

        # Hash should not equal the plain password
        assert hashed != password
        # Hash should be a string
        assert isinstance(hashed, str)
        # Hash should start with bcrypt prefix
        assert hashed.startswith("$2b$")

    def test_verify_correct_password(self):
        """Test password verification with correct password."""
        password = "correct_password"
        hashed = get_password_hash(password)

        assert verify_password(password, hashed) is True

    def test_verify_incorrect_password(self):
        """Test password verification with incorrect password."""
        password = "correct_password"
        wrong_password = "wrong_password"
        hashed = get_password_hash(password)

        assert verify_password(wrong_password, hashed) is False

    def test_different_hashes_for_same_password(self):
        """Test that same password produces different hashes (salt)."""
        password = "same_password"
        hash1 = get_password_hash(password)
        hash2 = get_password_hash(password)

        # Different hashes due to different salts
        assert hash1 != hash2
        # But both should verify correctly
        assert verify_password(password, hash1) is True
        assert verify_password(password, hash2) is True


class TestAccessToken:
    """Test JWT access token creation and verification."""

    def test_create_access_token_with_user_id(self):
        """Test creating access token with user ID."""
        user_id = 123
        token = create_access_token(subject=user_id)

        # Token should be a string
        assert isinstance(token, str)
        # Should be able to decode
        payload = decode_token(token)
        assert payload is not None
        assert payload["sub"] == str(user_id)

    def test_create_access_token_with_string_subject(self):
        """Test creating access token with string subject."""
        subject = "user@example.com"
        token = create_access_token(subject=subject)

        payload = decode_token(token)
        assert payload is not None
        assert payload["sub"] == subject

    def test_access_token_has_expiration(self):
        """Test that access token includes expiration."""
        user_id = 456
        token = create_access_token(subject=user_id)

        payload = decode_token(token)
        assert payload is not None
        assert "exp" in payload

        # Expiration should be in the future
        exp_timestamp = payload["exp"]
        assert exp_timestamp > datetime.now(UTC).timestamp()

    def test_access_token_custom_expiration(self):
        """Test creating access token with custom expiration."""
        user_id = 789
        custom_delta = timedelta(hours=1)
        token = create_access_token(subject=user_id, expires_delta=custom_delta)

        payload = decode_token(token)
        assert payload is not None

        # Check expiration is approximately correct (within 5 seconds)
        expected_exp = datetime.now(UTC) + custom_delta
        actual_exp = datetime.fromtimestamp(payload["exp"], UTC)
        assert abs((expected_exp - actual_exp).total_seconds()) < 5

    def test_decode_invalid_token(self):
        """Test decoding an invalid token."""
        invalid_token = "invalid.token.here"
        payload = decode_token(invalid_token)

        assert payload is None

    def test_decode_expired_token(self):
        """Test decoding an expired token."""
        user_id = 999
        # Create token that expires immediately
        past_delta = timedelta(seconds=-10)
        token = create_access_token(subject=user_id, expires_delta=past_delta)

        # Should not decode expired token
        payload = decode_token(token)
        assert payload is None


class TestRefreshToken:
    """Test refresh token generation."""

    def test_create_refresh_token(self):
        """Test creating a refresh token."""
        token = create_refresh_token()

        # Should be a string
        assert isinstance(token, str)
        # Should be URL-safe
        assert all(c.isalnum() or c in "-_" for c in token)
        # Should be sufficiently long (64 bytes = ~86 chars in base64)
        assert len(token) > 80

    def test_refresh_tokens_are_unique(self):
        """Test that refresh tokens are unique."""
        token1 = create_refresh_token()
        token2 = create_refresh_token()

        assert token1 != token2

    def test_refresh_token_expiration(self):
        """Test refresh token expiration calculation."""
        expiration = create_refresh_token_expiration()

        # Should be a datetime
        assert isinstance(expiration, datetime)
        # Should be in the future
        assert expiration > datetime.now(UTC)
        # Should be approximately 7 days from now
        expected = datetime.now(UTC) + timedelta(days=settings.jwt_refresh_token_expire_days)
        assert abs((expiration - expected).total_seconds()) < 5


class TestPasswordResetToken:
    """Test password reset token generation."""

    def test_create_password_reset_token(self):
        """Test creating a password reset token."""
        token = create_password_reset_token()

        # Should be a string
        assert isinstance(token, str)
        # Should be URL-safe
        assert all(c.isalnum() or c in "-_" for c in token)
        # Should be sufficiently long (32 bytes = ~43 chars in base64)
        assert len(token) > 40

    def test_password_reset_tokens_are_unique(self):
        """Test that password reset tokens are unique."""
        token1 = create_password_reset_token()
        token2 = create_password_reset_token()

        assert token1 != token2

    def test_password_reset_expiration(self):
        """Test password reset token expiration calculation."""
        expiration = create_password_reset_expiration()

        # Should be a datetime
        assert isinstance(expiration, datetime)
        # Should be in the future
        assert expiration > datetime.now(UTC)
        # Should be approximately 1 hour from now
        expected = datetime.now(UTC) + timedelta(
            hours=settings.password_reset_token_expire_hours
        )
        assert abs((expiration - expected).total_seconds()) < 5
