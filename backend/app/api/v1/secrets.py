from datetime import UTC, datetime
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.config import Settings, get_settings
from app.core.encryption import vault_crypto
from app.models.audit_log import AuditLog
from app.models.secret import Secret
from app.models.team_member import TeamMember
from app.schemas.secret import (
    SecretCreate,
    SecretDecrypted,
    SecretResponse,
    SecretRotate,
    SecretUpdate,
)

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


@router.get("", response_model=list[SecretResponse])
async def list_secrets(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    team_id: int = Query(..., description="Team ID to list secrets for"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
) -> list[Secret]:
    """List all secrets for a team."""
    member = check_team_access(db, current_user.id, team_id)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a member of this team",
        )

    secrets = (
        db.query(Secret)
        .filter(Secret.team_id == team_id)
        .offset(skip)
        .limit(limit)
        .all()
    )
    return secrets


@router.post("", response_model=SecretResponse, status_code=status.HTTP_201_CREATED)
async def create_secret(
    secret_in: SecretCreate,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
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
    )
    db.add(secret)
    db.commit()
    db.refresh(secret)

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


@router.get("/{secret_id}", response_model=SecretDecrypted)
async def get_secret(
    secret_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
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

    # Handle value encryption separately
    if "value" in update_data:
        encrypted_value = vault_crypto.encrypt_secret(
            update_data.pop("value"), settings.master_key_bytes
        )
        secret.encrypted_value = encrypted_value

    for field, value in update_data.items():
        setattr(secret, field, value)

    db.commit()
    db.refresh(secret)

    log_action(
        db,
        team_id=secret.team_id,
        action="update",
        resource_type="secret",
        resource_id=secret.id,
        user_id=current_user.id,
    )
    db.commit()

    return secret


@router.delete("/{secret_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_secret(
    secret_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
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

    db.delete(secret)

    log_action(
        db,
        team_id=team_id,
        action="delete",
        resource_type="secret",
        resource_id=secret_id,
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
    secret.encrypted_value = encrypted_value
    secret.last_rotated_at = datetime.now(UTC)
    secret.encryption_version += 1

    db.commit()
    db.refresh(secret)

    log_action(
        db,
        team_id=secret.team_id,
        action="rotate",
        resource_type="secret",
        resource_id=secret.id,
        user_id=current_user.id,
    )
    db.commit()

    return secret
