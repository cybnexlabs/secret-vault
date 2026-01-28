import logging
from typing import Annotated

from fastapi import Depends

from app.config import Settings, get_settings

logger = logging.getLogger(__name__)


class EmailService:
    """Email service for sending authentication emails."""

    def __init__(self, settings: Settings):
        self.settings = settings

    async def send_password_reset_email(
        self, email: str, reset_token: str, reset_url: str
    ) -> bool:
        """
        Send password reset email.

        For now, this logs the reset link.
        In production, implement actual SMTP sending.
        """
        full_reset_url = f"{reset_url}?token={reset_token}"

        logger.info(
            f"[MOCK EMAIL] Password Reset\n"
            f"To: {email}\n"
            f"Reset Link: {full_reset_url}\n"
            f"Token expires in 1 hour."
        )

        # In production, implement:
        # - HTML email template
        # - SMTP connection
        # - Error handling and retries
        # - Email queue for async processing

        return True

    async def send_welcome_email(self, email: str, name: str | None = None) -> bool:
        """Send welcome email after registration."""
        logger.info(
            f"[MOCK EMAIL] Welcome to SecretVault\n"
            f"To: {email}\n"
            f"Welcome message content here..."
        )
        return True


def get_email_service(
    settings: Annotated[Settings, Depends(get_settings)],
) -> EmailService:
    """Get email service instance."""
    return EmailService(settings)
