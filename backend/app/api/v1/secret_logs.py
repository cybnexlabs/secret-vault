import csv
import io
from datetime import datetime
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.models.secret_log import SecretLog
from app.models.team_member import TeamMember
from app.schemas.secret_log import SecretLogExportFormat, SecretLogResponse
from app.services.secret_audit_service import SecretAuditService

router = APIRouter()


def check_team_admin(db: Session, user_id: int, team_id: int) -> TeamMember | None:
    """Check if user has admin access to team."""
    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == user_id)
        .first()
    )
    if not member or member.role != "admin":
        return None
    return member


@router.get("", response_model=list[SecretLogResponse])
async def list_secret_logs(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    team_id: int = Query(..., description="Team ID to list logs for"),
    secret_id: int | None = Query(None, description="Filter by secret ID"),
    action: str | None = Query(None, description="Filter by action"),
    user_id: int | None = Query(None, description="Filter by user ID"),
    start_date: datetime | None = Query(None, description="Filter logs after this date"),
    end_date: datetime | None = Query(None, description="Filter logs before this date"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=500),
) -> list[SecretLog]:
    """List secret logs for a team with filtering (admin only)."""
    member = check_team_admin(db, current_user.id, team_id)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    # Build query
    query = db.query(SecretLog).filter(SecretLog.team_id == team_id)

    if secret_id is not None:
        query = query.filter(SecretLog.secret_id == secret_id)
    if action:
        query = query.filter(SecretLog.action == action)
    if user_id is not None:
        query = query.filter(SecretLog.user_id == user_id)
    if start_date:
        query = query.filter(SecretLog.created_at >= start_date)
    if end_date:
        query = query.filter(SecretLog.created_at <= end_date)

    logs = (
        query.order_by(SecretLog.created_at.desc()).offset(skip).limit(limit).all()
    )
    return logs


@router.get("/export")
async def export_secret_logs(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    team_id: int = Query(..., description="Team ID to export logs for"),
    format: str = Query("json", description="Export format: json, csv, or siem"),
    secret_id: int | None = Query(None, description="Filter by secret ID"),
    action: str | None = Query(None, description="Filter by action"),
    start_date: datetime | None = Query(None, description="Filter logs after this date"),
    end_date: datetime | None = Query(None, description="Filter logs before this date"),
    limit: int = Query(500, ge=1, le=500),
) -> Response:
    """Export secret logs in various formats (admin only)."""
    member = check_team_admin(db, current_user.id, team_id)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    # Build query
    query = db.query(SecretLog).filter(SecretLog.team_id == team_id)

    if secret_id is not None:
        query = query.filter(SecretLog.secret_id == secret_id)
    if action:
        query = query.filter(SecretLog.action == action)
    if start_date:
        query = query.filter(SecretLog.created_at >= start_date)
    if end_date:
        query = query.filter(SecretLog.created_at <= end_date)

    logs = query.order_by(SecretLog.created_at.desc()).limit(limit).all()

    # Export based on format
    if format == "csv":
        return _export_csv(logs)
    elif format == "siem":
        return _export_siem(logs)
    else:  # json
        return _export_json(logs)


def _export_json(logs: list[SecretLog]) -> Response:
    """Export logs as JSON."""
    import json

    data = [
        {
            "id": log.id,
            "secret_id": log.secret_id,
            "secret_name": log.secret_name,
            "team_id": log.team_id,
            "user_id": log.user_id,
            "action": log.action,
            "ip_address": log.ip_address,
            "user_agent": log.user_agent,
            "geo_country": log.geo_country,
            "geo_city": log.geo_city,
            "version_before": log.version_before,
            "version_after": log.version_after,
            "status": log.status,
            "error_message": log.error_message,
            "created_at": log.created_at.isoformat(),
            "change_summary": log.change_summary,
        }
        for log in logs
    ]

    return Response(
        content=json.dumps(data, indent=2),
        media_type="application/json",
        headers={
            "Content-Disposition": f"attachment; filename=secret_logs_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        },
    )


def _export_csv(logs: list[SecretLog]) -> Response:
    """Export logs as CSV."""
    output = io.StringIO()
    writer = csv.writer(output)

    # Write header
    writer.writerow(
        [
            "id",
            "secret_id",
            "secret_name",
            "team_id",
            "user_id",
            "action",
            "ip_address",
            "version_before",
            "version_after",
            "status",
            "created_at",
            "geo_country",
            "geo_city",
        ]
    )

    # Write data
    for log in logs:
        writer.writerow(
            [
                log.id,
                log.secret_id or "",
                log.secret_name or "",
                log.team_id,
                log.user_id or "",
                log.action,
                log.ip_address or "",
                log.version_before or "",
                log.version_after or "",
                log.status,
                log.created_at.isoformat(),
                log.geo_country or "",
                log.geo_city or "",
            ]
        )

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename=secret_logs_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
        },
    )


def _export_siem(logs: list[SecretLog]) -> Response:
    """Export logs in CEF (Common Event Format) for SIEM integration."""
    output = io.StringIO()

    for log in logs:
        # CEF format: CEF:Version|Device Vendor|Device Product|Device Version|Signature ID|Name|Severity|Extension
        cef_line = (
            f"CEF:0|SecretVault|SecretManagement|1.0|{log.action}|"
            f"Secret {log.action}|5|"
            f"src={log.ip_address or 'unknown'} "
            f"suser={log.user_id or 'unknown'} "
            f"act={log.action} "
            f"outcome={log.status} "
            f"cs1Label=SecretID cs1={log.secret_id or 'unknown'} "
            f"cs2Label=SecretName cs2={log.secret_name or 'unknown'} "
            f"cs3Label=VersionBefore cs3={log.version_before or 'unknown'} "
            f"cs4Label=VersionAfter cs4={log.version_after or 'unknown'} "
            f"end={int(log.created_at.timestamp() * 1000)}\n"
        )
        output.write(cef_line)

    return Response(
        content=output.getvalue(),
        media_type="text/plain",
        headers={
            "Content-Disposition": f"attachment; filename=secret_logs_{datetime.now().strftime('%Y%m%d_%H%M%S')}.cef"
        },
    )


@router.get("/verify-chain")
async def verify_hash_chain(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    team_id: int = Query(..., description="Team ID to verify hash chain for"),
) -> dict[str, Any]:
    """Verify the integrity of the secret logs hash chain (admin only)."""
    member = check_team_admin(db, current_user.id, team_id)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    result = SecretAuditService.verify_hash_chain(db, team_id)
    return result
