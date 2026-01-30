from datetime import UTC, datetime, timedelta
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.config import Settings, get_settings
from app.core.encryption import vault_crypto
from app.models.audit_log import AuditLog
from app.models.secret import Secret
from app.models.secret_version import SecretVersion
from app.models.team_member import TeamMember
from app.schemas.secret import (
    GenerateRandomSecretResponse,
    SecretCreate,
    SecretDecrypted,
    SecretListResponse,
    SecretResponse,
    SecretRotate,
    SecretStats,
    SecretUpdate,
)
from app.schemas.secret_log import SecretRollback, SecretVersionResponse
from app.services.secret_audit_service import SecretAuditService
from app.services.secret_version_service import SecretVersionService

router = APIRouter()


def check_team_access(
    db: Session, user_id: int, team_id: int, require_write: bool = False
) -> TeamMember | None:
    """Check if user has access to team."""
    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == user_id)
        .first()
    )
    if not member:
        return None
    if require_write and member.role == "viewer":
        return None
    return member


def log_action(
    db: Session,
    team_id: int,
    action: str,
    resource_type: str,
    resource_id: int,
    user_id: int,
    status: str = "success",
    details: dict[str, Any] | None = None,
) -> None:
    """Create an audit log entry."""
    log = AuditLog(
        team_id=team_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        user_id=user_id,
        status=status,
        details=details,
    )
    db.add(log)


def get_computed_expiration(secret: Secret, rotation_days: int = 90) -> datetime | None:
    """Calculate computed expiration date from last_rotated_at or created_at + rotation period."""
    base_date = secret.last_rotated_at or secret.created_at
    if not base_date:
        return None
    return base_date + timedelta(days=rotation_days)


def get_computed_status(secret: Secret, rotation_days: int = 90) -> str:
    """Calculate secret status based on computed expiration.

    Status logic consistent with dashboard stats:
    - expired: computed expiration date has passed
    - expiring-soon: expires within 7 days
    - active: expires in more than 7 days or never expires
    """
    computed_expires = get_computed_expiration(secret, rotation_days)
    if not computed_expires:
        return "active"

    now = datetime.now(UTC)
    # Ensure both datetimes are timezone-aware for comparison
    if computed_expires.tzinfo is None:
        computed_expires = computed_expires.replace(tzinfo=UTC)

    days_until_expiration = (computed_expires - now).days

    if days_until_expiration < 0:
        return "expired"
    elif days_until_expiration <= 7:
        return "expiring-soon"
    else:
        return "active"


@router.get("", response_model=SecretListResponse)
async def list_secrets(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    team_id: int = Query(..., description="Team ID to list secrets for"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: str | None = Query(None, description="Search by secret name"),
    key_type: str | None = Query(None, description="Filter by key type"),
    status_param: str | None = Query(
        None,
        description="Filter by status: active, expiring-soon, expired",
        alias="status",
    ),
    sort_by: str = Query(
        "expires_at",
        description="Sort by field: created_at, last_rotated_at, expires_at",
    ),
    sort_order: str = Query("desc", description="Sort order: asc or desc"),
) -> dict[str, Any]:
    """List secrets for a team with search, filter, and sort."""
    member = check_team_access(db, current_user.id, team_id)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a member of this team",
        )

    # Validate sort parameters
    allowed_sort_fields = {"created_at", "last_rotated_at", "expires_at"}
    if sort_by not in allowed_sort_fields:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid sort_by field. Allowed: {', '.join(allowed_sort_fields)}",
        )

    if sort_order not in {"asc", "desc"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid sort_order. Allowed: asc, desc",
        )

    # Base query
    query = db.query(Secret).filter(Secret.team_id == team_id)

    # Apply search filter
    if search:
        query = query.filter(Secret.name.ilike(f"%{search}%"))

    # Apply key_type filter
    if key_type:
        query = query.filter(Secret.key_type == key_type)

    # For expires_at sorting or status filtering, we need to fetch all matching secrets
    # and filter/sort in Python since we're using computed values
    if sort_by == "expires_at" or status_param:
        # Fetch all secrets matching search/key_type filters
        all_secrets = query.all()

        # Apply status filter based on computed expiration
        if status_param:
            all_secrets = [
                s for s in all_secrets if get_computed_status(s) == status_param
            ]

        # Get total count after status filter
        total = len(all_secrets)

        # Apply sorting (always sort, even if filtered)
        if sort_by == "expires_at":
            # Sort by computed expiration date
            all_secrets.sort(
                key=lambda s: get_computed_expiration(s) or datetime.max,
                reverse=(sort_order == "desc"),
            )
        elif sort_by == "created_at":
            all_secrets.sort(
                key=lambda s: s.created_at or datetime.min,
                reverse=(sort_order == "desc"),
            )
        elif sort_by == "last_rotated_at":
            all_secrets.sort(
                key=lambda s: s.last_rotated_at or datetime.min,
                reverse=(sort_order == "desc"),
            )

        # Apply pagination
        secrets = all_secrets[skip : skip + limit]
    else:
        # Simple case: no computed fields needed for sort/filter
        # Get total count before pagination
        total = query.count()

        # Apply sorting
        sort_column = getattr(Secret, sort_by)
        if sort_order == "asc":
            query = query.order_by(sort_column.asc())
        else:
            query = query.order_by(sort_column.desc())

        # Apply pagination
        secrets = query.offset(skip).limit(limit).all()

    return {"data": secrets, "total": total}


@router.get("/stats", response_model=SecretStats)
async def get_secret_stats(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    team_id: int = Query(..., description="Team ID"),
) -> SecretStats:
    """Get secret statistics for a team using computed expiration dates."""
    member = check_team_access(db, current_user.id, team_id)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a member of this team",
        )

    # Fetch all secrets for the team
    all_secrets = db.query(Secret).filter(Secret.team_id == team_id).all()

    total_count = len(all_secrets)
    active_count = sum(1 for s in all_secrets if get_computed_status(s) == "active")
    expiring_soon_count = sum(
        1 for s in all_secrets if get_computed_status(s) == "expiring-soon"
    )

    return SecretStats(
        total_count=total_count,
        active_count=active_count,
        expiring_soon_count=expiring_soon_count,
    )


@router.post("", response_model=SecretResponse, status_code=status.HTTP_201_CREATED)
async def create_secret(
    secret_in: SecretCreate,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    request: Request,
) -> Secret:
    """Create a new secret."""
    member = check_team_access(
        db, current_user.id, secret_in.team_id, require_write=True
    )
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No write access to this team",
        )

    # Check for duplicate name
    existing = (
        db.query(Secret)
        .filter(Secret.team_id == secret_in.team_id, Secret.name == secret_in.name)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Secret with this name already exists",
        )

    # Encrypt the secret value
    encrypted_value = vault_crypto.encrypt_secret(
        secret_in.value, settings.master_key_bytes
    )

    secret = Secret(
        team_id=secret_in.team_id,
        name=secret_in.name,
        encrypted_value=encrypted_value,
        key_type=secret_in.key_type,
        expires_at=secret_in.expires_at,
        rotation_schedule=secret_in.rotation_schedule,
        created_by=current_user.id,
        current_version=1,
    )
    db.add(secret)
    db.flush()  # Get the secret ID without committing

    # Create initial version
    SecretVersionService.create_version(
        db=db,
        secret=secret,
        encrypted_value=encrypted_value,
        encryption_version=secret.encryption_version,
        created_by=current_user.id,
        change_reason="Initial secret creation",
    )

    # Log the action using SecretAuditService
    SecretAuditService.log_action(
        db=db,
        team_id=secret_in.team_id,
        action="create",
        secret_id=secret.id,
        secret_name=secret.name,
        user_id=current_user.id,
        request=request,
        version_after=1,
        change_summary={"name": secret.name, "key_type": secret.key_type},
    )

    # Keep old audit_logs for backward compatibility
    log_action(
        db,
        team_id=secret_in.team_id,
        action="create",
        resource_type="secret",
        resource_id=secret.id,
        user_id=current_user.id,
        details={"name": secret.name},
    )
    db.commit()

    return secret


CHARSETS = {
    "alphanumeric": "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
    "alphanumeric_special": "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*",
    "hex": "0123456789abcdef",
    "base64": "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",
}


@router.get("/generate-random", response_model=GenerateRandomSecretResponse)
async def generate_random_secret(
    current_user: CurrentUser,
    length: int = Query(32, ge=16, le=128),
    charset: str = Query("alphanumeric_special"),
) -> dict[str, str | int | float]:
    """Generate a cryptographically secure random secret value (NIST SP 800-90A compliant)."""
    import math
    import secrets

    chars = CHARSETS.get(charset)
    if chars is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown charset: {charset}. Available: {', '.join(CHARSETS.keys())}",
        )

    value = "".join(secrets.choice(chars) for _ in range(length))
    entropy_bits = math.log2(len(chars)) * length

    return {"value": value, "length": length, "entropy_bits": round(entropy_bits, 2)}


@router.get("/{secret_id}", response_model=SecretDecrypted)
async def get_secret(
    secret_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    request: Request,
) -> dict[str, Any]:
    """Get a secret with decrypted value."""
    secret = db.query(Secret).filter(Secret.id == secret_id).first()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret not found",
        )

    member = check_team_access(db, current_user.id, secret.team_id)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No access to this secret",
        )

    # Decrypt the secret
    decrypted_value = vault_crypto.decrypt_secret(
        secret.encrypted_value, settings.master_key_bytes
    )

    # Log with SecretAuditService
    SecretAuditService.log_action(
        db=db,
        team_id=secret.team_id,
        action="read",
        secret_id=secret.id,
        secret_name=secret.name,
        user_id=current_user.id,
        request=request,
    )

    # Keep old audit_logs for backward compatibility
    log_action(
        db,
        team_id=secret.team_id,
        action="read",
        resource_type="secret",
        resource_id=secret.id,
        user_id=current_user.id,
    )
    db.commit()

    return {
        **SecretResponse.model_validate(secret).model_dump(),
        "value": decrypted_value,
    }


@router.put("/{secret_id}", response_model=SecretResponse)
async def update_secret(
    secret_id: int,
    secret_in: SecretUpdate,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    request: Request,
) -> Secret:
    """Update a secret."""
    secret = db.query(Secret).filter(Secret.id == secret_id).first()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret not found",
        )

    member = check_team_access(db, current_user.id, secret.team_id, require_write=True)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No write access to this secret",
        )

    update_data = secret_in.model_dump(exclude_unset=True)
    version_before = secret.current_version
    change_summary: dict[str, str | bool] = {}

    # Handle value encryption separately
    if "value" in update_data:
        encrypted_value = vault_crypto.encrypt_secret(
            update_data.pop("value"), settings.master_key_bytes
        )
        secret.encrypted_value = encrypted_value
        secret.current_version += 1
        change_summary["value_updated"] = True

        # Create new version
        SecretVersionService.create_version(
            db=db,
            secret=secret,
            encrypted_value=encrypted_value,
            encryption_version=secret.encryption_version,
            created_by=current_user.id,
            change_reason="Secret value updated",
        )

    for field, value in update_data.items():
        setattr(secret, field, value)
        change_summary[field] = str(value)

    # Log with SecretAuditService
    SecretAuditService.log_action(
        db=db,
        team_id=secret.team_id,
        action="update",
        secret_id=secret.id,
        secret_name=secret.name,
        user_id=current_user.id,
        request=request,
        version_before=version_before,
        version_after=secret.current_version,
        change_summary=change_summary,
    )

    # Keep old audit_logs for backward compatibility
    log_action(
        db,
        team_id=secret.team_id,
        action="update",
        resource_type="secret",
        resource_id=secret.id,
        user_id=current_user.id,
    )
    db.commit()
    db.refresh(secret)

    return secret


@router.delete("/{secret_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_secret(
    secret_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    request: Request,
) -> None:
    """Delete a secret."""
    secret = db.query(Secret).filter(Secret.id == secret_id).first()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret not found",
        )

    member = check_team_access(db, current_user.id, secret.team_id, require_write=True)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No write access to this secret",
        )

    team_id = secret.team_id
    secret_name = secret.name
    secret_id_value = secret.id

    # Log deletion before deleting (secret_id will become NULL after delete due to CASCADE)
    SecretAuditService.log_action(
        db=db,
        team_id=team_id,
        action="delete",
        secret_id=None,  # Will be NULL after deletion
        secret_name=secret_name,  # Denormalized for audit trail
        user_id=current_user.id,
        request=request,
        change_summary={"name": secret_name},
    )

    db.delete(secret)

    # Keep old audit_logs for backward compatibility
    log_action(
        db,
        team_id=team_id,
        action="delete",
        resource_type="secret",
        resource_id=secret_id_value,
        user_id=current_user.id,
        details={"name": secret_name},
    )
    db.commit()


@router.post("/{secret_id}/rotate", response_model=SecretResponse)
async def rotate_secret(
    secret_id: int,
    rotate_in: SecretRotate,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    request: Request,
) -> Secret:
    """Rotate a secret with a new value."""
    secret = db.query(Secret).filter(Secret.id == secret_id).first()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret not found",
        )

    member = check_team_access(db, current_user.id, secret.team_id, require_write=True)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No write access to this secret",
        )

    # Encrypt new value
    encrypted_value = vault_crypto.encrypt_secret(
        rotate_in.new_value, settings.master_key_bytes
    )
    version_before = secret.current_version
    secret.encrypted_value = encrypted_value
    secret.last_rotated_at = datetime.now(UTC)
    secret.encryption_version += 1
    secret.current_version += 1

    # Create new version for rotation
    SecretVersionService.create_version(
        db=db,
        secret=secret,
        encrypted_value=encrypted_value,
        encryption_version=secret.encryption_version,
        created_by=current_user.id,
        change_reason="Secret rotated",
    )

    # Log with SecretAuditService
    last_rotated = secret.last_rotated_at
    rotated_at_str = last_rotated.isoformat() if last_rotated is not None else ""
    SecretAuditService.log_action(
        db=db,
        team_id=secret.team_id,
        action="rotate",
        secret_id=secret.id,
        secret_name=secret.name,
        user_id=current_user.id,
        request=request,
        version_before=version_before,
        version_after=secret.current_version,
        change_summary={"rotated_at": rotated_at_str},
    )

    # Keep old audit_logs for backward compatibility
    log_action(
        db,
        team_id=secret.team_id,
        action="rotate",
        resource_type="secret",
        resource_id=secret.id,
        user_id=current_user.id,
    )
    db.commit()
    db.refresh(secret)

    return secret


@router.get("/{secret_id}/versions", response_model=list[SecretVersionResponse])
async def get_secret_versions(
    secret_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    limit: int = Query(50, ge=1, le=100),
) -> list[SecretVersion]:
    """Get version history for a secret."""
    secret = db.query(Secret).filter(Secret.id == secret_id).first()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret not found",
        )

    member = check_team_access(db, current_user.id, secret.team_id)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No access to this secret",
        )

    versions = SecretVersionService.get_version_history(db, secret_id, limit)
    return versions


@router.post("/{secret_id}/rollback", response_model=SecretResponse)
async def rollback_secret(
    secret_id: int,
    rollback_in: SecretRollback,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    request: Request,
) -> Secret:
    """Rollback a secret to a previous version."""
    secret = db.query(Secret).filter(Secret.id == secret_id).first()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret not found",
        )

    member = check_team_access(db, current_user.id, secret.team_id, require_write=True)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No write access to this secret",
        )

    try:
        version_before = secret.current_version
        old_version, new_version = SecretVersionService.rollback_to_version(
            db=db,
            secret=secret,
            target_version=rollback_in.version,
            rolled_back_by=current_user.id,
            reason=rollback_in.reason,
        )

        # Log the rollback
        SecretAuditService.log_action(
            db=db,
            team_id=secret.team_id,
            action="rollback",
            secret_id=secret.id,
            secret_name=secret.name,
            user_id=current_user.id,
            request=request,
            version_before=version_before,
            version_after=secret.current_version,
            change_summary={
                "rolled_back_from": version_before,
                "rolled_back_to": rollback_in.version,
                "reason": rollback_in.reason,
            },
        )

        db.commit()
        db.refresh(secret)

        return secret

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        ) from e
