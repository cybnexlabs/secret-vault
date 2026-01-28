from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.api.deps import CurrentUser, DbSession
from app.schemas.user import (
    AccountDeleteRequest,
    PasswordChangeRequest,
    UserDetailResponse,
    UserProfileUpdate,
)
from app.services.user_service import UserService

router = APIRouter()


def get_user_service(db: DbSession) -> UserService:
    """Dependency to get UserService instance."""
    return UserService(db)


UserServiceDep = Annotated[UserService, Depends(get_user_service)]


@router.get("/me", response_model=UserDetailResponse)
def get_current_user_profile(
    current_user: CurrentUser,
    user_service: UserServiceDep,
) -> UserDetailResponse:
    """
    Get current user's profile with extended information.
    Returns user details including team count.
    """
    return user_service.get_user_detail(current_user.id)


@router.get("/username/check")
def check_username_availability(
    username: str,
    current_user: CurrentUser,
    user_service: UserServiceDep,
) -> dict[str, bool]:
    """
    Check if a username is available.
    Returns {"available": true/false}
    """
    try:
        from app.core.username import validate_username
        validate_username(username)
    except ValueError:
        # Invalid username format
        return {"available": False}
    
    available = user_service.check_username_available(username, current_user.id)
    return {"available": available}


@router.put("/me", response_model=UserDetailResponse)
def update_current_user_profile(
    current_user: CurrentUser,
    user_service: UserServiceDep,
    data: UserProfileUpdate,
) -> UserDetailResponse:
    """
    Update current user's profile.
    Only github_username and avatar_url can be updated.
    """
    return user_service.update_profile(current_user, data)


@router.put("/me/password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(
    current_user: CurrentUser,
    user_service: UserServiceDep,
    data: PasswordChangeRequest,
) -> None:
    """
    Change current user's password.
    Requires current password verification.
    Revokes all refresh tokens after successful password change.
    """
    user_service.change_password(current_user, data.current_password, data.new_password)


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_current_user_account(
    current_user: CurrentUser,
    user_service: UserServiceDep,
    data: AccountDeleteRequest,
) -> None:
    """
    Delete (soft delete) current user's account.
    Requires password verification and exact confirmation string "DELETE MY ACCOUNT".
    Blocks deletion if user owns teams.
    Revokes all refresh tokens after successful deletion.
    """
    user_service.delete_account(current_user, data.password, data.confirmation)
