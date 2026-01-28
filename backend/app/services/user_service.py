from datetime import UTC, datetime

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.security import get_password_hash, verify_password
from app.models.refresh_token import RefreshToken
from app.models.team_member import TeamMember
from app.models.user import User
from app.schemas.user import UserDetailResponse, UserProfileUpdate


class UserService:
    """Service for user management operations."""

    def __init__(self, db: Session):
        self.db = db

    def get_user_detail(self, user_id: int) -> UserDetailResponse:
        """Get user details with team counts."""
        user = self.db.query(User).filter(User.id == user_id).first()

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        # Count teams where user is a member or owner
        teams_count = (
            self.db.query(func.count(TeamMember.id))
            .filter(TeamMember.user_id == user_id)
            .scalar()
            or 0
        )

        return UserDetailResponse(
            id=user.id,
            email=user.email,
            username=user.username,
            github_username=user.github_username,
            github_id=user.github_id,
            avatar_url=user.avatar_url,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at,
            teams_count=teams_count,
        )

    def check_username_available(self, username: str, current_user_id: int | None = None) -> bool:
        """
        Check if a username is available.
        
        Args:
            username: The username to check
            current_user_id: Optional current user ID (to allow checking own username)
            
        Returns:
            True if available, False otherwise
        """
        query = self.db.query(User).filter(User.username == username)
        
        # Exclude current user if checking for update
        if current_user_id:
            query = query.filter(User.id != current_user_id)
        
        existing = query.first()
        return existing is None

    def update_profile(self, user: User, data: UserProfileUpdate) -> UserDetailResponse:
        """Update user profile (username, github_username and avatar_url only)."""
        if data.username is not None:
            # Check if username is already taken by another user
            if data.username != user.username:
                existing = self.db.query(User).filter(User.username == data.username).first()
                if existing:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Username already taken",
                    )
            user.username = data.username

        if data.github_username is not None:
            user.github_username = data.github_username

        if data.avatar_url is not None:
            user.avatar_url = data.avatar_url

        self.db.commit()
        self.db.refresh(user)

        return self.get_user_detail(user.id)

    def change_password(
        self, user: User, current_password: str, new_password: str
    ) -> None:
        """
        Change user password.
        Verifies current password, updates to new password, and revokes all tokens.
        """
        # Verify current password
        if not user.password_hash:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password authentication not enabled for this account",
            )

        if not verify_password(current_password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Current password is incorrect",
            )

        # Update password
        user.password_hash = get_password_hash(new_password)

        # Revoke all refresh tokens for security
        self.db.query(RefreshToken).filter(
            RefreshToken.user_id == user.id,
            RefreshToken.revoked == False,  # noqa: E712
        ).update({"revoked": True, "revoked_at": datetime.now(UTC)})

        self.db.commit()

    def delete_account(self, user: User, password: str, confirmation: str) -> None:
        """
        Soft delete user account.
        Requires password verification and exact confirmation string.
        Blocks deletion if user owns teams.
        """
        # Verify password
        if not user.password_hash:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password authentication not enabled for this account",
            )

        if not verify_password(password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Password is incorrect",
            )

        # Verify confirmation string
        if confirmation != "DELETE MY ACCOUNT":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail='Confirmation must be exactly "DELETE MY ACCOUNT"',
            )

        # Check if user owns any teams
        from app.models.team import Team

        owned_teams_count = (
            self.db.query(func.count(Team.id)).filter(Team.owner_id == user.id).scalar()
            or 0
        )

        if owned_teams_count > 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot delete account. You own {owned_teams_count} team(s). Please transfer ownership or delete the teams first.",
            )

        # Soft delete: set is_active to False
        user.is_active = False

        # Revoke all refresh tokens
        self.db.query(RefreshToken).filter(
            RefreshToken.user_id == user.id,
            RefreshToken.revoked == False,  # noqa: E712
        ).update({"revoked": True, "revoked_at": datetime.now(UTC)})

        self.db.commit()
