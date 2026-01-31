from datetime import datetime
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import CurrentUser, get_db
from app.models.audit_log import AuditLog
from app.models.secret import Secret
from app.models.team_member import TeamMember
from app.schemas.audit_log import AuditLogListResponse, AuditLogResponse

router = APIRouter()


@router.get("", response_model=AuditLogListResponse)
async def list_audit_logs(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    team_id: int = Query(..., description="Team ID to list audit logs for"),
    action: str | None = Query(
        None, description="Filter by resource type (e.g., 'secret', 'team', 'auth')"
    ),
    sort_order: str = Query("desc", description="Sort order: 'asc' or 'desc'"),
    from_date: datetime | None = Query(
        None, description="Filter logs from this date (inclusive)"
    ),
    to_date: datetime | None = Query(
        None, description="Filter logs to this date (inclusive)"
    ),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
) -> dict[str, Any]:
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

    # Validate sort_order
    if sort_order not in ("asc", "desc"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="sort_order must be 'asc' or 'desc'",
        )

    # Build query with filters (include team relationship)
    query = (
        db.query(AuditLog)
        .options(joinedload(AuditLog.team))
        .filter(AuditLog.team_id == team_id)
    )

    if action:
        # Filter by resource_type instead of action prefix
        query = query.filter(AuditLog.resource_type == action)

    if from_date:
        query = query.filter(AuditLog.created_at >= from_date)

    if to_date:
        query = query.filter(AuditLog.created_at <= to_date)

    # Count total before pagination
    total = query.count()

    # Apply sorting
    if sort_order == "asc":
        query = query.order_by(AuditLog.created_at.asc())
    else:
        query = query.order_by(AuditLog.created_at.desc())

    # Apply pagination
    logs = query.offset(skip).limit(limit).all()

    # Add team_name to each log
    logs_with_team = []
    for log in logs:
        log_dict = {
            "id": log.id,
            "user_id": log.user_id,
            "action": log.action,
            "resource_type": log.resource_type,
            "resource_id": log.resource_id,
            "team_id": log.team_id,
            "team_name": log.team.name if log.team else None,
            "ip_address": log.ip_address,
            "user_agent": log.user_agent,
            "status": log.status,
            "details": log.details,
            "created_at": log.created_at,
        }
        logs_with_team.append(log_dict)

    return {"data": logs_with_team, "total": total}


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
