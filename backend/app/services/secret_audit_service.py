import hashlib
from datetime import UTC, datetime, timedelta
from typing import Any

from fastapi import Request
from sqlalchemy.orm import Session

from app.models.audit_retention_policy import AuditRetentionPolicy
from app.models.secret_log import SecretLog


class SecretAuditService:
    """Service for creating and managing secret audit logs with hash chain integrity."""

    @staticmethod
    def _compute_hash(
        team_id: int,
        action: str,
        secret_id: int | None,
        user_id: int | None,
        created_at: datetime,
        previous_hash: str | None,
    ) -> str:
        """Compute SHA-256 hash for log entry to create hash chain."""
        data = (
            f"{team_id}:{action}:{secret_id}:{user_id}:"
            f"{created_at.isoformat()}:{previous_hash or ''}"
        )
        return hashlib.sha256(data.encode()).hexdigest()

    @staticmethod
    def _get_previous_hash(db: Session, team_id: int) -> str | None:
        """Get the hash of the most recent log entry for this team."""
        last_log = (
            db.query(SecretLog)
            .filter(SecretLog.team_id == team_id)
            .order_by(SecretLog.created_at.desc())
            .first()
        )
        return last_log.log_hash if last_log else None

    @staticmethod
    def _extract_client_info(request: Request | None) -> tuple[str | None, str | None]:
        """
        Extract IP address and user agent from request.

        Stores full IP address and user agent for audit purposes.
        Note: Sensitive data will be anonymized after retention period.
        """
        if not request:
            return None, None

        # Get IP address (full address for audit trail)
        ip_address = None
        if hasattr(request, "client") and request.client:
            ip_address = request.client.host

        # Get user agent from headers
        user_agent = request.headers.get("user-agent")

        return ip_address, user_agent

    @staticmethod
    def _calculate_retention(
        db: Session, team_id: int, log_type: str = "secret_log"
    ) -> datetime | None:
        """Calculate retention_until date based on team policy."""
        policy = (
            db.query(AuditRetentionPolicy)
            .filter(
                AuditRetentionPolicy.team_id == team_id,
                AuditRetentionPolicy.log_type == log_type,
            )
            .first()
        )

        if policy:
            return datetime.now(UTC) + timedelta(days=policy.retention_days)
        return None  # No expiration if no policy

    @staticmethod
    def log_action(
        db: Session,
        team_id: int,
        action: str,
        secret_id: int | None = None,
        secret_name: str | None = None,
        user_id: int | None = None,
        request: Request | None = None,
        version_before: int | None = None,
        version_after: int | None = None,
        change_summary: dict[str, Any] | None = None,
        status: str = "success",
        error_message: str | None = None,
        compliance_tags: dict[str, Any] | None = None,
    ) -> SecretLog:
        """
        Create an immutable audit log entry with hash chain.

        Args:
            db: Database session
            team_id: Team ID
            action: Action performed (create, read, update, delete, rotate, rollback)
            secret_id: Secret ID (optional, may be None for deleted secrets)
            secret_name: Secret name (denormalized for deleted secrets)
            user_id: User ID who performed the action
            request: FastAPI request object for extracting IP/user-agent
            version_before: Version before the change
            version_after: Version after the change
            change_summary: JSON summary of what changed
            status: Status (success/failure)
            error_message: Error message if status is failure
            compliance_tags: Additional compliance metadata

        Returns:
            Created SecretLog instance
        """
        created_at = datetime.now(UTC)
        previous_hash = SecretAuditService._get_previous_hash(db, team_id)
        log_hash = SecretAuditService._compute_hash(
            team_id, action, secret_id, user_id, created_at, previous_hash
        )

        ip_address, user_agent = SecretAuditService._extract_client_info(request)
        retention_until = SecretAuditService._calculate_retention(db, team_id)

        log = SecretLog(
            team_id=team_id,
            action=action,
            secret_id=secret_id,
            secret_name=secret_name,
            user_id=user_id,
            ip_address=ip_address,
            user_agent=user_agent,
            previous_hash=previous_hash,
            log_hash=log_hash,
            version_before=version_before,
            version_after=version_after,
            change_summary=change_summary,
            status=status,
            error_message=error_message,
            compliance_tags=compliance_tags,
            retention_until=retention_until,
            created_at=created_at,
        )

        db.add(log)
        return log

    @staticmethod
    def verify_hash_chain(db: Session, team_id: int) -> dict[str, Any]:
        """
        Verify the integrity of the hash chain for a team's logs.

        Returns:
            Dict with verification results
        """
        logs = (
            db.query(SecretLog)
            .filter(SecretLog.team_id == team_id)
            .order_by(SecretLog.created_at.asc())
            .all()
        )

        if not logs:
            return {"valid": True, "total_logs": 0, "message": "No logs to verify"}

        previous_hash: str | None = None
        invalid_logs = []

        for log in logs:
            expected_hash = SecretAuditService._compute_hash(
                log.team_id,
                log.action,
                log.secret_id,
                log.user_id,
                log.created_at,
                previous_hash,
            )

            if log.log_hash != expected_hash:
                invalid_logs.append(
                    {
                        "log_id": log.id,
                        "expected_hash": expected_hash,
                        "actual_hash": log.log_hash,
                    }
                )

            if log.previous_hash != previous_hash:
                invalid_logs.append(
                    {
                        "log_id": log.id,
                        "error": "previous_hash mismatch",
                        "expected": previous_hash,
                        "actual": log.previous_hash,
                    }
                )

            previous_hash = log.log_hash

        return {
            "valid": len(invalid_logs) == 0,
            "total_logs": len(logs),
            "invalid_logs": invalid_logs,
            "message": "Hash chain is valid"
            if not invalid_logs
            else f"Found {len(invalid_logs)} integrity issues",
        }
