"""Tests for username validation utilities."""

import pytest

from app.core.username import (
    UsernameValidationError,
    generate_default_username,
    validate_username,
)


class TestUsernameValidation:
    """Test username validation."""

    def test_valid_username(self):
        """Test that valid usernames pass validation."""
        valid_usernames = [
            "user",
            "test-user",
            "test_user",
            "user123",
            "abc",  # minimum length
            "a" * 20,  # maximum length
            "Test-User_123",  # mixed case and special chars
        ]

        for username in valid_usernames:
            assert validate_username(username) is True

    def test_username_too_short(self):
        """Test that usernames shorter than 3 characters fail."""
        with pytest.raises(UsernameValidationError) as exc_info:
            validate_username("ab")

        assert "at least 3 characters" in str(exc_info.value)

    def test_username_too_long(self):
        """Test that usernames longer than 20 characters fail."""
        with pytest.raises(UsernameValidationError) as exc_info:
            validate_username("a" * 21)

        assert "not exceed 20 characters" in str(exc_info.value)

    def test_username_invalid_characters(self):
        """Test that usernames with invalid characters fail."""
        invalid_usernames = [
            "user@name",  # @ not allowed
            "user name",  # space not allowed
            "user!name",  # ! not allowed
            "user.name",  # . not allowed
            "user#name",  # # not allowed
        ]

        for username in invalid_usernames:
            with pytest.raises(UsernameValidationError) as exc_info:
                validate_username(username)

            assert "alphanumeric" in str(exc_info.value).lower()

    def test_username_restricted(self):
        """Test that restricted usernames fail."""
        restricted = [
            "admin",
            "Admin",  # case insensitive
            "ADMIN",
            "system",
            "root",
            "moderator",
        ]

        for username in restricted:
            with pytest.raises(UsernameValidationError) as exc_info:
                validate_username(username)

            assert "restricted" in str(exc_info.value).lower()

    def test_username_empty(self):
        """Test that empty username fails."""
        with pytest.raises(UsernameValidationError) as exc_info:
            validate_username("")

        assert "required" in str(exc_info.value).lower()


class TestDefaultUsernameGeneration:
    """Test default username generation."""

    def test_generate_from_simple_email(self):
        """Test generating username from simple email."""
        username = generate_default_username("john@example.com")

        assert username is not None
        assert len(username) >= 3
        assert len(username) <= 20
        assert username.startswith("john_")

    def test_generate_from_complex_email(self):
        """Test generating username from email with special characters."""
        username = generate_default_username("john.doe+test@example.com")

        assert username is not None
        assert len(username) >= 3
        assert len(username) <= 20
        # Special characters should be removed
        assert "." not in username
        assert "+" not in username

    def test_generate_from_short_email(self):
        """Test generating username from very short email."""
        username = generate_default_username("a@example.com")

        assert username is not None
        assert len(username) >= 3
        assert len(username) <= 20
        # Should use default prefix
        assert username.startswith("user_")

    def test_generate_from_long_email(self):
        """Test generating username from long email."""
        long_local = "verylongemailaddress123456789"
        username = generate_default_username(f"{long_local}@example.com")

        assert username is not None
        assert len(username) <= 20  # Must respect max length

    def test_generated_username_is_valid(self):
        """Test that generated usernames always pass validation."""
        test_emails = [
            "john@example.com",
            "jane.doe@example.com",
            "test+user@example.com",
            "a@b.c",
            "very.long.email.address.here@example.com",
        ]

        for email in test_emails:
            username = generate_default_username(email)
            # Should not raise
            assert validate_username(username) is True

    def test_generated_usernames_are_unique(self):
        """Test that generated usernames from same email are different."""
        email = "john@example.com"

        # Generate multiple usernames
        usernames = {generate_default_username(email) for _ in range(10)}

        # Should all be different (due to random suffix)
        assert len(usernames) == 10
