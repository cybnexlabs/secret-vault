"""
Scheduled task for anonymizing PII in audit logs after retention period.

This task runs daily to comply with GDPR data minimization principles.
"""

from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import update
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.audit_log import AuditLog
from app.models.secret_log import SecretLog


def anonymize_old_audit_logs(retention_days: int = 90) -> dict[str, Any]:
    """
    Anonymize PII (IP addresses, user agents) in audit logs older than retention period.

    Args:
        retention_days: Number of days to retain PII (default: 90 days per GDPR)

    Returns:
        Dict with counts of anonymized records
    """
    db: Session = SessionLocal()
    try:
        cutoff_date = datetime.now(UTC) - timedelta(days=retention_days)

        # Anonymize AuditLog entries
        audit_result = db.execute(
            update(AuditLog)
            .where(
                AuditLog.created_at < cutoff_date,
                AuditLog.anonymized_at.is_(None),
            )
            .values(
                ip_address=None,
                user_agent=None,
                anonymized_at=datetime.now(UTC),
            )
        )

        # Anonymize SecretLog entries
        secret_result = db.execute(
            update(SecretLog)
            .where(
                SecretLog.created_at < cutoff_date,
                SecretLog.ip_address.isnot(None),
            )
            .values(
                ip_address=None,
                user_agent=None,
            )
        )

        db.commit()

        return {
            "audit_logs_anonymized": getattr(audit_result, "rowcount", 0) or 0,
            "secret_logs_anonymized": getattr(secret_result, "rowcount", 0) or 0,
            "cutoff_date": cutoff_date.isoformat(),
        }
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()


def run_anonymization_task() -> None:
    """
    Run the anonymization task with default settings.

    This function should be called by your task scheduler (Celery, APScheduler, cron, etc.)
    """
    result = anonymize_old_audit_logs(retention_days=90)
    print(f"Anonymization complete: {result}")


if __name__ == "__main__":
    # Can be run manually for testing
    run_anonymization_task()
