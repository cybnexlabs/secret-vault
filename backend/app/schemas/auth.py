import re

from pydantic import BaseModel, EmailStr, field_validator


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

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        """Validate password strength using NIST-compliant requirements.
        
        Requires all four character classes as per PASSWORD_POLICY.md:
        - Uppercase letters (A-Z)
        - Lowercase letters (a-z)
        - Numbers (0-9)
        - Special characters (!@#$%^&*-_+=)
        """
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if len(v) > 64:
            raise ValueError("Password must not exceed 64 characters")

        # Check all required character classes
        has_uppercase = bool(re.search(r"[A-Z]", v))
        has_lowercase = bool(re.search(r"[a-z]", v))
        has_number = bool(re.search(r"\d", v))
        has_special = bool(re.search(r"[!@#$%^&*\-_+=]", v))

        # Build specific error message for missing requirements
        missing_requirements = []
        if not has_uppercase:
            missing_requirements.append("uppercase letter")
        if not has_lowercase:
            missing_requirements.append("lowercase letter")
        if not has_number:
            missing_requirements.append("number")
        if not has_special:
            missing_requirements.append("special character (!@#$%^&*-_+=)")

        if missing_requirements:
            raise ValueError(
                f"Password must contain: {', '.join(missing_requirements)}"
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
        """Validate password strength using NIST-compliant requirements.
        
        Requires all four character classes as per PASSWORD_POLICY.md:
        - Uppercase letters (A-Z)
        - Lowercase letters (a-z)
        - Numbers (0-9)
        - Special characters (!@#$%^&*-_+=)
        """
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if len(v) > 64:
            raise ValueError("Password must not exceed 64 characters")

        # Check all required character classes
        has_uppercase = bool(re.search(r"[A-Z]", v))
        has_lowercase = bool(re.search(r"[a-z]", v))
        has_number = bool(re.search(r"\d", v))
        has_special = bool(re.search(r"[!@#$%^&*\-_+=]", v))

        # Build specific error message for missing requirements
        missing_requirements = []
        if not has_uppercase:
            missing_requirements.append("uppercase letter")
        if not has_lowercase:
            missing_requirements.append("lowercase letter")
        if not has_number:
            missing_requirements.append("number")
        if not has_special:
            missing_requirements.append("special character (!@#$%^&*-_+=)")

        if missing_requirements:
            raise ValueError(
                f"Password must contain: {', '.join(missing_requirements)}"
            )
        return v


class ResetPasswordResponse(BaseModel):
    message: str


# Token revocation
class RevokeTokenRequest(BaseModel):
    refresh_token: str


class RevokeTokenResponse(BaseModel):
    message: str
