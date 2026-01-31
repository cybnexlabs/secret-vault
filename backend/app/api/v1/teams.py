from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.models.audit_log import AuditLog
from app.models.secret import Secret
from app.models.team import Team
from app.models.team_member import TeamMember
from app.models.user import User
from app.schemas.team import (
    TeamCreate,
    TeamMemberCreate,
    TeamMemberResponse,
    TeamMemberUpdate,
    TeamResponse,
    TeamStats,
    TeamUpdate,
    TeamWithMembers,
)

router = APIRouter()


def _log_team_action(
    db: Session,
    team_id: int,
    user_id: int,
    action: str,
    request: Request,
    resource_id: int | None = None,
) -> None:
    """Create audit log entry for team actions."""
    ip_address = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")

    log = AuditLog(
        team_id=team_id,
        action=action,
        resource_type="team",
        resource_id=resource_id,
        user_id=user_id,
        ip_address=ip_address,
        user_agent=user_agent,
        status="success",
    )
    db.add(log)


@router.get("", response_model=list[TeamResponse])
async def list_teams(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
) -> list[Team]:
    """List all teams the user is a member of."""
    teams = (
        db.query(Team)
        .join(TeamMember)
        .filter(TeamMember.user_id == current_user.id)
        .offset(skip)
        .limit(limit)
        .all()
    )
    return teams


@router.post("", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
async def create_team(
    team_in: TeamCreate,
    current_user: CurrentUser,
    request: Request,
    db: Annotated[Session, Depends(get_db)],
) -> Team:
    """Create a new team."""
    team = Team(
        name=team_in.name,
        description=team_in.description,
        owner_id=current_user.id,
    )
    db.add(team)
    db.flush()

    # Add owner as admin member
    member = TeamMember(
        team_id=team.id,
        user_id=current_user.id,
        role="admin",
    )
    db.add(member)

    # Log team creation
    _log_team_action(db, team.id, current_user.id, "create", request, team.id)

    db.commit()
    db.refresh(team)

    return team


@router.get("/{team_id}", response_model=TeamWithMembers)
async def get_team(
    team_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> Team:
    """Get team details including members."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    # Check membership
    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == current_user.id)
        .first()
    )
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a member of this team",
        )

    return team


@router.get("/{team_id}/stats", response_model=TeamStats)
async def get_team_stats(
    team_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> TeamStats:
    """Get team statistics."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    # Check membership
    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == current_user.id)
        .first()
    )
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a member of this team",
        )

    # Count team members
    members_count = db.query(TeamMember).filter(TeamMember.team_id == team_id).count()

    # Count secrets for this team
    secrets_count = db.query(Secret).filter(Secret.team_id == team_id).count()

    return TeamStats(
        members_count=members_count,
        secrets_count=secrets_count,
        api_requests_count=0,  # Placeholder for future implementation
    )


@router.put("/{team_id}", response_model=TeamResponse)
async def update_team(
    team_id: int,
    team_in: TeamUpdate,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> Team:
    """Update team settings."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    # Only owner or admin can update
    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == current_user.id)
        .first()
    )
    if not member or (member.role != "admin" and team.owner_id != current_user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    update_data = team_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(team, field, value)

    db.commit()
    db.refresh(team)
    return team


@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_team(
    team_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    """Delete a team (owner only)."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    if team.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the team owner can delete the team",
        )

    db.delete(team)
    db.commit()


@router.get("/{team_id}/members", response_model=list[TeamMemberResponse])
async def list_team_members(
    team_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> list[TeamMember]:
    """List all members of a team."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == current_user.id)
        .first()
    )
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a member of this team",
        )

    return db.query(TeamMember).filter(TeamMember.team_id == team_id).all()


@router.post(
    "/{team_id}/members",
    response_model=TeamMemberResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_team_member(
    team_id: int,
    member_in: TeamMemberCreate,
    current_user: CurrentUser,
    request: Request,
    db: Annotated[Session, Depends(get_db)],
) -> TeamMember:
    """Add a member to the team."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    # Only owner or admin can add members
    current_member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == current_user.id)
        .first()
    )
    if not current_member or (
        current_member.role != "admin" and team.owner_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    # Check if user exists
    user = db.query(User).filter(User.id == member_in.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    # Check if already a member
    existing = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == member_in.user_id)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already a team member",
        )

    member = TeamMember(
        team_id=team_id,
        user_id=member_in.user_id,
        role=member_in.role,
    )
    db.add(member)

    # Log team action
    _log_team_action(
        db, team_id, current_user.id, "add_member", request, member_in.user_id
    )

    db.commit()
    db.refresh(member)

    return member


@router.delete("/{team_id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_team_member(
    team_id: int,
    user_id: int,
    current_user: CurrentUser,
    request: Request,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    """Remove a member from the team."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    # Only owner or admin can remove members
    current_member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == current_user.id)
        .first()
    )
    if not current_member or (
        current_member.role != "admin" and team.owner_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    # Cannot remove owner
    if user_id == team.owner_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot remove team owner",
        )

    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == user_id)
        .first()
    )
    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Member not found",
        )

    # Log team action
    _log_team_action(db, team_id, current_user.id, "remove_member", request, user_id)

    db.delete(member)
    db.commit()


@router.put("/{team_id}/members/{user_id}", response_model=TeamMemberResponse)
async def update_team_member(
    team_id: int,
    user_id: int,
    member_in: TeamMemberUpdate,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> TeamMember:
    """Update a team member's role (admin/owner only)."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    # Check admin access
    current_member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == current_user.id)
        .first()
    )
    if not current_member or (
        current_member.role != "admin" and team.owner_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    # Cannot change owner's role
    if user_id == team.owner_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot change team owner's role",
        )

    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == user_id)
        .first()
    )
    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Member not found",
        )

    member.role = member_in.role
    db.commit()
    db.refresh(member)
    return member
