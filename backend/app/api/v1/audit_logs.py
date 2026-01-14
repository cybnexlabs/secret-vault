from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.models.audit_log import AuditLog
from app.models.secret import Secret
from app.models.team_member import TeamMember
from app.schemas.audit_log import AuditLogResponse

router = APIRouter()


@router.get("", response_model=list[AuditLogResponse])
async def list_audit_logs(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    team_id: int = Query(..., description="Team ID to list audit logs for"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
) -> list[AuditLog]:
    """List audit logs for a team (admin only)."""
    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == current_user.id)
        .first()
    )
    if not member or member.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    logs = (
        db.query(AuditLog)
        .filter(AuditLog.team_id == team_id)
        .order_by(AuditLog.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return logs


@router.get("/{secret_id}", response_model=list[AuditLogResponse])
async def get_secret_audit_logs(
    secret_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
) -> list[AuditLog]:
    """Get audit logs for a specific secret."""
    secret = db.query(Secret).filter(Secret.id == secret_id).first()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret not found",
        )

    member = (
        db.query(TeamMember)
        .filter(
            TeamMember.team_id == secret.team_id, TeamMember.user_id == current_user.id
        )
        .first()
    )
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No access to this secret",
        )

    logs = (
        db.query(AuditLog)
        .filter(
            AuditLog.team_id == secret.team_id,
            AuditLog.resource_type == "secret",
            AuditLog.resource_id == secret_id,
        )
        .order_by(AuditLog.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return logs
