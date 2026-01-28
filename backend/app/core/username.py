"""Username validation and generation utilities."""
import re
import secrets
from typing import Literal

# Username rules
USERNAME_MIN_LENGTH = 3
USERNAME_MAX_LENGTH = 20
USERNAME_PATTERN = re.compile(r"^[a-zA-Z0-9_-]+$")

# Restricted usernames that cannot be used
RESTRICTED_USERNAMES = {
    "admin",
    "administrator",
    "system",
    "root",
    "support",
    "help",
    "api",
    "www",
    "ftp",
    "mail",
    "smtp",
    "pop",
    "imap",
    "test",
    "guest",
    "user",
    "moderator",
    "mod",
}


class UsernameValidationError(ValueError):
    """Exception raised for username validation errors."""

    pass


def validate_username(username: str) -> Literal[True]:
    """
    Validate a username according to the rules.
    
    Rules:
    - 3-20 characters
    - Only alphanumeric, dashes, and underscores
    - Not a restricted word
    
    Args:
        username: The username to validate
        
    Returns:
        True if valid
        
    Raises:
        UsernameValidationError: If username doesn't meet requirements
    """
    if not username:
        raise UsernameValidationError("Username is required")
    
    if len(username) < USERNAME_MIN_LENGTH:
        raise UsernameValidationError(
            f"Username must be at least {USERNAME_MIN_LENGTH} characters"
        )
    
    if len(username) > USERNAME_MAX_LENGTH:
        raise UsernameValidationError(
            f"Username must not exceed {USERNAME_MAX_LENGTH} characters"
        )
    
    if not USERNAME_PATTERN.match(username):
        raise UsernameValidationError(
            "Username can only contain alphanumeric characters, dashes, and underscores"
        )
    
    if username.lower() in RESTRICTED_USERNAMES:
        raise UsernameValidationError(
            f"Username '{username}' is restricted and cannot be used"
        )
    
    return True


def generate_default_username(email: str) -> str:
    """
    Generate a default username from an email address.
    
    Takes the local part of the email (before @) and appends a random suffix.
    Ensures the result is a valid username.
    
    Args:
        email: The email address to generate from
        
    Returns:
        A valid username
    """
    # Get the local part of the email (before @)
    local_part = email.split("@")[0]
    
    # Remove any invalid characters
    sanitized = re.sub(r"[^a-zA-Z0-9_-]", "", local_part)
    
    # If nothing left or too short, use a default prefix
    if len(sanitized) < 3:
        sanitized = "user"
    
    # Truncate to leave room for suffix (max 20 chars, need 5 for suffix)
    max_base_length = USERNAME_MAX_LENGTH - 5
    sanitized = sanitized[:max_base_length]
    
    # Add random 4-character suffix
    suffix = secrets.token_hex(2)  # 4 hex chars
    
    username = f"{sanitized}_{suffix}"
    
    # Ensure it's valid (should always be at this point)
    try:
        validate_username(username)
    except UsernameValidationError:
        # Fallback to pure random if something went wrong
        username = f"user_{secrets.token_hex(3)}"
    
    return username
