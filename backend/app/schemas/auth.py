import re

from pydantic import BaseModel, EmailStr, field_validator

from app.core.username import validate_username, UsernameValidationError


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: int | None = None
    exp: int | None = None


class GitHubCallback(BaseModel):
    code: str
    state: str


# Registration
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    username: str | None = None

    @field_validator("username")
    @classmethod
    def validate_username_field(cls, v: str | None) -> str | None:
        """Validate username if provided."""
        if v is not None and v.strip():
            try:
                validate_username(v)
            except UsernameValidationError as e:
                raise ValueError(str(e)) from e
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        """Validate password strength using NIST-compliant 3-of-4 rule."""
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if len(v) > 64:
            raise ValueError("Password must not exceed 64 characters")

        # Count character classes present
        has_uppercase = bool(re.search(r"[A-Z]", v))
        has_lowercase = bool(re.search(r"[a-z]", v))
        has_number = bool(re.search(r"\d", v))
        has_special = bool(re.search(r"[!@#$%^&*\-_+=]", v))

        char_class_count = sum([has_uppercase, has_lowercase, has_number, has_special])

        if char_class_count < 3:
            raise ValueError(
                "Password must contain characters from at least 3 of the following: "
                "uppercase letters, lowercase letters, numbers, special characters (!@#$%^&*-_+=)"
            )
        return v


class RegisterResponse(BaseModel):
    user_id: int
    email: str
    access_token: str
    token_type: str = "bearer"


# Login
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict[str, str | int | bool]


# Token refresh
class RefreshTokenRequest(BaseModel):
    refresh_token: str | None = None


class RefreshTokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


# Password reset
class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ForgotPasswordResponse(BaseModel):
    message: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        """Validate password strength using NIST-compliant 3-of-4 rule."""
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if len(v) > 64:
            raise ValueError("Password must not exceed 64 characters")

        # Count character classes present
        has_uppercase = bool(re.search(r"[A-Z]", v))
        has_lowercase = bool(re.search(r"[a-z]", v))
        has_number = bool(re.search(r"\d", v))
        has_special = bool(re.search(r"[!@#$%^&*\-_+=]", v))

        char_class_count = sum([has_uppercase, has_lowercase, has_number, has_special])

        if char_class_count < 3:
            raise ValueError(
                "Password must contain characters from at least 3 of the following: "
                "uppercase letters, lowercase letters, numbers, special characters (!@#$%^&*-_+=)"
            )
        return v


class ResetPasswordResponse(BaseModel):
    message: str


# Token revocation
class RevokeTokenRequest(BaseModel):
    refresh_token: str


class RevokeTokenResponse(BaseModel):
    message: str
