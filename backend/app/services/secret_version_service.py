import hashlib
from datetime import UTC, datetime

from sqlalchemy.orm import Session

from app.core.encryption import vault_crypto
from app.models.secret import Secret
from app.models.secret_version import SecretVersion


class SecretVersionService:
    """Service for managing secret versioning and rollback."""

    @staticmethod
    def _compute_value_hash(encrypted_value: bytes) -> str:
        """Compute SHA-256 hash of encrypted value for integrity checking."""
        return hashlib.sha256(encrypted_value).hexdigest()

    @staticmethod
    def create_version(
        db: Session,
        secret: Secret,
        encrypted_value: bytes,
        encryption_version: int,
        created_by: int | None,
        change_reason: str | None = None,
    ) -> SecretVersion:
        """
        Create a new version of a secret.

        Args:
            db: Database session
            secret: Secret instance
            encrypted_value: Encrypted value to store
            encryption_version: Encryption version number
            created_by: User ID who created this version
            change_reason: Optional reason for the change

        Returns:
            Created SecretVersion instance
        """
        # Calculate the next version number
        next_version = secret.current_version

        # Compute hash of encrypted value
        value_hash = SecretVersionService._compute_value_hash(encrypted_value)

        version = SecretVersion(
            secret_id=secret.id,
            version=next_version,
            encrypted_value=encrypted_value,
            value_hash=value_hash,
            encryption_version=encryption_version,
            created_by=created_by,
            change_reason=change_reason,
            created_at=datetime.now(UTC),
        )

        db.add(version)

        # Update secret's current version
        secret.current_version = next_version

        return version

    @staticmethod
    def get_version_history(
        db: Session, secret_id: int, limit: int = 50
    ) -> list[SecretVersion]:
        """
        Get version history for a secret.

        Args:
            db: Database session
            secret_id: Secret ID
            limit: Maximum number of versions to return

        Returns:
            List of SecretVersion instances ordered by version descending
        """
        return (
            db.query(SecretVersion)
            .filter(SecretVersion.secret_id == secret_id)
            .order_by(SecretVersion.version.desc())
            .limit(limit)
            .all()
        )

    @staticmethod
    def get_version_by_number(
        db: Session, secret_id: int, version: int
    ) -> SecretVersion | None:
        """Get a specific version of a secret."""
        return (
            db.query(SecretVersion)
            .filter(
                SecretVersion.secret_id == secret_id, SecretVersion.version == version
            )
            .first()
        )

    @staticmethod
    def rollback_to_version(
        db: Session,
        secret: Secret,
        target_version: int,
        rolled_back_by: int | None,
        reason: str | None = None,
    ) -> tuple[SecretVersion, SecretVersion]:
        """
        Rollback a secret to a previous version by creating a new version.

        This doesn't delete history - it creates a new version with the old content.

        Args:
            db: Database session
            secret: Secret instance
            target_version: Version number to rollback to
            rolled_back_by: User ID performing the rollback
            reason: Optional reason for rollback

        Returns:
            Tuple of (old_version, new_version)

        Raises:
            ValueError: If target version doesn't exist
        """
        # Get the target version
        old_version = SecretVersionService.get_version_by_number(
            db, secret.id, target_version
        )
        if not old_version:
            raise ValueError(f"Version {target_version} not found")

        # Mark the old version as rolled back
        old_version.rolled_back_at = datetime.now(UTC)
        old_version.rolled_back_by = rolled_back_by

        # Create a new version with the old content
        rollback_reason = (
            f"Rollback to version {target_version}"
            + (f": {reason}" if reason else "")
        )

        # Increment current version and create new version
        secret.current_version += 1

        new_version = SecretVersion(
            secret_id=secret.id,
            version=secret.current_version,
            encrypted_value=old_version.encrypted_value,
            value_hash=old_version.value_hash,
            encryption_version=old_version.encryption_version,
            created_by=rolled_back_by,
            change_reason=rollback_reason,
            created_at=datetime.now(UTC),
        )

        db.add(new_version)

        # Update the secret's encrypted value
        secret.encrypted_value = old_version.encrypted_value
        secret.encryption_version = old_version.encryption_version

        return old_version, new_version
