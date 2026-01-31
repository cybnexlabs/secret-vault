from datetime import UTC, datetime, timedelta

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.config import Settings
from app.core.security import (
    create_access_token,
    create_password_reset_expiration,
    create_password_reset_token,
    create_refresh_token,
    create_refresh_token_expiration,
    get_password_hash,
    verify_password,
)
from app.core.username import generate_default_username
from app.models.login_attempt import LoginAttempt
from app.models.password_reset_token import PasswordResetToken
from app.models.refresh_token import RefreshToken
from app.models.user import User


class AuthService:
    """Service for authentication operations."""

    def __init__(self, db: Session, settings: Settings):
        self.db = db
        self.settings = settings

    def check_rate_limit(self, email: str, ip_address: str | None) -> None:
        """Check if user has exceeded login attempts (by email and IP)."""
        cutoff_time = datetime.now(UTC) - timedelta(
            minutes=self.settings.login_attempt_window_minutes
        )

        # Check email-based rate limit
        email_attempts = (
            self.db.query(LoginAttempt)
            .filter(
                LoginAttempt.email == email,
                LoginAttempt.attempted_at > cutoff_time,
                LoginAttempt.success == False,  # noqa: E712
            )
            .count()
        )

        if email_attempts >= self.settings.max_login_attempts:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many login attempts. Please try again in {self.settings.login_attempt_window_minutes} minutes.",
            )

        # Check IP-based rate limit
        if ip_address:
            ip_attempts = (
                self.db.query(LoginAttempt)
                .filter(
                    LoginAttempt.ip_address == ip_address,
                    LoginAttempt.attempted_at > cutoff_time,
                    LoginAttempt.success == False,  # noqa: E712
                )
                .count()
            )

            if ip_attempts >= self.settings.max_login_attempts_per_ip:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Too many login attempts from this IP. Please try again in {self.settings.login_attempt_window_minutes} minutes.",
                )

    def check_signup_rate_limit(self, ip_address: str | None) -> None:
        """Check if IP has exceeded signup attempts."""
        if not ip_address:
            return

        cutoff_time = datetime.now(UTC) - timedelta(
            minutes=self.settings.signup_attempt_window_minutes
        )

        # Count recent signups from this IP
        recent_signups = (
            self.db.query(LoginAttempt)
            .filter(
                LoginAttempt.ip_address == ip_address,
                LoginAttempt.attempted_at > cutoff_time,
                LoginAttempt.email.like("%@%"),  # All signup attempts have valid emails
                LoginAttempt.success == True,  # noqa: E712 - Successful registrations
            )
            .count()
        )

        if recent_signups >= self.settings.max_signup_attempts_per_ip:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many signup attempts. Please try again in {self.settings.signup_attempt_window_minutes} minutes.",
            )

    def check_password_reset_rate_limit(self, ip_address: str | None) -> None:
        """Check if IP has exceeded password reset attempts."""
        if not ip_address:
            return

        cutoff_time = datetime.now(UTC) - timedelta(
            minutes=self.settings.password_reset_attempt_window_minutes
        )

        recent_attempts = (
            self.db.query(LoginAttempt)
            .filter(
                LoginAttempt.ip_address == ip_address,
                LoginAttempt.attempted_at > cutoff_time,
            )
            .count()
        )

        if recent_attempts >= self.settings.max_password_reset_attempts_per_ip:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many password reset attempts. Please try again in {self.settings.password_reset_attempt_window_minutes} minutes.",
            )

    def record_password_reset_attempt(self, email: str, ip_address: str | None) -> None:
        """Record a password reset attempt with full IP for security audit."""
        attempt = LoginAttempt(
            email=email,
            ip_address=ip_address,
            success=False,
        )
        self.db.add(attempt)
        self.db.commit()

    def record_login_attempt(
        self, email: str, ip_address: str | None, success: bool
    ) -> None:
        """Record a login attempt with full IP for security audit."""
        attempt = LoginAttempt(
            email=email,
            ip_address=ip_address,
            success=success,
        )
        self.db.add(attempt)
        self.db.commit()

    def register_user(
        self,
        email: str,
        password: str,
        username: str | None = None,
        ip_address: str | None = None,
    ) -> tuple[User, str, str]:
        """
        Register a new user with email/password.
        Returns (user, access_token, refresh_token)
        """
        # Check signup rate limit
        self.check_signup_rate_limit(ip_address)

        # Check if user already exists
        existing_user = self.db.query(User).filter(User.email == email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered",
            )

        # Handle username
        if username:
            # Check if username is already taken
            existing_username = (
                self.db.query(User).filter(User.username == username).first()
            )
            if existing_username:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Username already taken",
                )
        else:
            # Generate default username from email
            username = generate_default_username(email)
            # Ensure generated username is unique
            attempts = 0
            while self.db.query(User).filter(User.username == username).first():
                username = generate_default_username(email)
                attempts += 1
                if attempts > 10:
                    # Should be extremely rare, but prevent infinite loop
                    raise HTTPException(
                        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                        detail="Could not generate unique username",
                    )

        # Create user
        user = User(
            email=email,
            username=username,
            password_hash=get_password_hash(password),
            is_active=True,
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)

        # Record successful signup for rate limiting
        self.record_login_attempt(email, ip_address, True)

        # Create tokens
        access_token = create_access_token(subject=user.id)
        refresh_token_str = create_refresh_token()

        # Store refresh token
        refresh_token = RefreshToken(
            user_id=user.id,
            token=refresh_token_str,
            expires_at=create_refresh_token_expiration(),
        )
        self.db.add(refresh_token)
        self.db.commit()

        return user, access_token, refresh_token_str

    def authenticate_user(
        self, email: str, password: str, ip_address: str | None = None
    ) -> tuple[User, str, str]:
        """
        Authenticate user with email/password.
        Returns (user, access_token, refresh_token)
        """
        # Check rate limit
        self.check_rate_limit(email, ip_address)

        # Find user
        user = self.db.query(User).filter(User.email == email).first()

        if not user or not user.password_hash:
            # Record failed attempt
            self.record_login_attempt(email, ip_address, False)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
            )

        # Verify password
        if not verify_password(password, user.password_hash):
            # Record failed attempt
            self.record_login_attempt(email, ip_address, False)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
            )

        # Check if user is active
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive",
            )

        # Record successful attempt
        self.record_login_attempt(email, ip_address, True)

        # Create tokens
        access_token = create_access_token(subject=user.id)
        refresh_token_str = create_refresh_token()

        # Store refresh token
        refresh_token = RefreshToken(
            user_id=user.id,
            token=refresh_token_str,
            expires_at=create_refresh_token_expiration(),
        )
        self.db.add(refresh_token)
        self.db.commit()

        return user, access_token, refresh_token_str

    def refresh_access_token(self, refresh_token_str: str) -> tuple[str, str]:
        """
        Refresh access token using refresh token.
        Returns (new_access_token, new_refresh_token)
        Implements token rotation for security.
        """
        # Find refresh token
        refresh_token = (
            self.db.query(RefreshToken)
            .filter(RefreshToken.token == refresh_token_str)
            .first()
        )

        if not refresh_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )

        # Check if revoked
        if refresh_token.revoked:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token has been revoked",
            )

        # Check if expired
        # Ensure expires_at is timezone-aware for comparison
        expires_at = refresh_token.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=UTC)
        if expires_at < datetime.now(UTC):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token has expired",
            )

        # Revoke old refresh token (token rotation)
        refresh_token.revoked = True
        refresh_token.revoked_at = datetime.now(UTC)

        # Create new tokens
        user_id = refresh_token.user_id
        new_access_token = create_access_token(subject=user_id)
        new_refresh_token_str = create_refresh_token()

        # Store new refresh token
        new_refresh_token = RefreshToken(
            user_id=user_id,
            token=new_refresh_token_str,
            expires_at=create_refresh_token_expiration(),
        )
        self.db.add(new_refresh_token)
        self.db.commit()

        return new_access_token, new_refresh_token_str

    def initiate_password_reset(self, email: str) -> str | None:
        """
        Initiate password reset process.
        Returns reset token if user exists, None otherwise.
        Always returns success to prevent email enumeration.
        """
        user = self.db.query(User).filter(User.email == email).first()

        if not user:
            # Don't reveal that user doesn't exist
            return None

        # Invalidate any existing reset tokens for this user
        self.db.query(PasswordResetToken).filter(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used == False,  # noqa: E712
        ).update({"used": True, "used_at": datetime.now(UTC)})

        # Create new reset token
        reset_token_str = create_password_reset_token()
        reset_token = PasswordResetToken(
            user_id=user.id,
            token=reset_token_str,
            expires_at=create_password_reset_expiration(),
        )
        self.db.add(reset_token)
        self.db.commit()

        return reset_token_str

    def reset_password(self, token: str, new_password: str) -> None:
        """Reset user password using reset token."""
        # Find reset token
        reset_token = (
            self.db.query(PasswordResetToken)
            .filter(PasswordResetToken.token == token)
            .first()
        )

        if not reset_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired reset token",
            )

        # Check if already used
        if reset_token.used:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Reset token has already been used",
            )

        # Check if expired
        # Ensure expires_at is timezone-aware for comparison
        expires_at = reset_token.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=UTC)
        if expires_at < datetime.now(UTC):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Reset token has expired",
            )

        # Update user password
        user = self.db.query(User).filter(User.id == reset_token.user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        user.password_hash = get_password_hash(new_password)

        # Mark token as used
        reset_token.used = True
        reset_token.used_at = datetime.now(UTC)

        # Revoke all refresh tokens for security (force re-login)
        self.db.query(RefreshToken).filter(
            RefreshToken.user_id == user.id,
            RefreshToken.revoked == False,  # noqa: E712
        ).update({"revoked": True, "revoked_at": datetime.now(UTC)})

        self.db.commit()

    def revoke_refresh_token(self, refresh_token_str: str) -> None:
        """Revoke a refresh token."""
        refresh_token = (
            self.db.query(RefreshToken)
            .filter(RefreshToken.token == refresh_token_str)
            .first()
        )

        if not refresh_token:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Refresh token not found",
            )

        if refresh_token.revoked:
            # Already revoked, no-op
            return

        refresh_token.revoked = True
        refresh_token.revoked_at = datetime.now(UTC)
        self.db.commit()

    def revoke_all_user_tokens(self, user_id: int) -> None:
        """Revoke all refresh tokens for a user (e.g., on password change)."""
        self.db.query(RefreshToken).filter(
            RefreshToken.user_id == user_id,
            RefreshToken.revoked == False,  # noqa: E712
        ).update({"revoked": True, "revoked_at": datetime.now(UTC)})
        self.db.commit()
