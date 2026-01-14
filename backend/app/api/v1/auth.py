from typing import Annotated

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.config import Settings, get_settings
from app.core.security import create_access_token
from app.models.user import User
from app.schemas.auth import GitHubCallback, Token
from app.schemas.user import UserResponse

router = APIRouter()


@router.post("/github", response_model=Token)
async def github_oauth(
    callback: GitHubCallback,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> Token:
    """Exchange GitHub OAuth code for access token."""
    # Exchange code for GitHub access token
    async with httpx.AsyncClient() as client:
        token_response = await client.post(
            "https://github.com/login/oauth/access_token",
            json={
                "client_id": settings.github_client_id,
                "client_secret": settings.github_client_secret,
                "code": callback.code,
            },
            headers={"Accept": "application/json"},
        )

        if token_response.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to exchange code for token",
            )

        token_data = token_response.json()
        github_access_token = token_data.get("access_token")

        if not github_access_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid GitHub response",
            )

        # Get GitHub user info
        user_response = await client.get(
            "https://api.github.com/user",
            headers={
                "Authorization": f"Bearer {github_access_token}",
                "Accept": "application/vnd.github+json",
            },
        )

        if user_response.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to get GitHub user info",
            )

        github_user = user_response.json()
        github_id = github_user.get("id")
        github_username = github_user.get("login")
        github_email = github_user.get("email")

        # Get user's primary email if not public
        if not github_email:
            emails_response = await client.get(
                "https://api.github.com/user/emails",
                headers={
                    "Authorization": f"Bearer {github_access_token}",
                    "Accept": "application/vnd.github+json",
                },
            )
            if emails_response.status_code == 200:
                emails = emails_response.json()
                for email in emails:
                    if email.get("primary"):
                        github_email = email.get("email")
                        break

        if not github_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not retrieve email from GitHub",
            )

    # Find or create user
    user = db.query(User).filter(User.github_id == github_id).first()

    if not user:
        # Check if user exists with same email
        user = db.query(User).filter(User.email == github_email).first()
        if user:
            # Link GitHub account to existing user
            user.github_id = github_id
            user.github_username = github_username
        else:
            # Create new user
            user = User(
                email=github_email,
                github_id=github_id,
                github_username=github_username,
            )
            db.add(user)

        db.commit()
        db.refresh(user)

    # Create JWT token
    access_token = create_access_token(subject=user.id)
    return Token(access_token=access_token)


@router.post("/logout")
async def logout() -> dict[str, str]:
    """Logout user (client should discard token)."""
    return {"message": "Successfully logged out"}


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: CurrentUser) -> User:
    """Get current authenticated user info."""
    return current_user
