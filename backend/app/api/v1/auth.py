import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.config import Settings, get_settings
from app.core.email import EmailService, get_email_service
from app.core.security import create_access_token
from app.models.audit_log import AuditLog
from app.models.team_member import TeamMember
from app.models.user import User
from app.schemas.auth import (
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    GitHubCallback,
    LoginRequest,
    LoginResponse,
    RefreshTokenResponse,
    RegisterRequest,
    RegisterResponse,
    ResetPasswordRequest,
    ResetPasswordResponse,
    RevokeTokenRequest,
    RevokeTokenResponse,
    Token,
)
from app.schemas.user import UserResponse
from app.services.auth_service import AuthService

router = APIRouter()

# OAuth state token storage (in-memory dict with expiration)
# Structure: {state_token: expiration_datetime}
oauth_states: dict[str, datetime] = {}


def _cleanup_expired_states() -> None:
    """Remove expired state tokens from memory to prevent memory growth."""
    current_time = datetime.now(UTC)
    expired_states = [
        state for state, expiration in oauth_states.items() if expiration < current_time
    ]
    for state in expired_states:
        del oauth_states[state]


def _log_auth_action(
    db: Session,
    user_id: int,
    action: str,
    request: Request,
    status: str = "success",
) -> None:
    """Create audit log entries for auth actions across all user's teams."""
    # Get IP and user agent
    ip_address = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")

    # Get all teams the user belongs to
    team_memberships = db.query(TeamMember).filter(TeamMember.user_id == user_id).all()

    # Create audit log for each team
    for membership in team_memberships:
        log = AuditLog(
            team_id=membership.team_id,
            action=action,
            resource_type="auth",
            resource_id=user_id,
            user_id=user_id,
            ip_address=ip_address,
            user_agent=user_agent,
            status=status,
        )
        db.add(log)


@router.get("/github/authorize")
async def github_authorize(
    settings: Annotated[Settings, Depends(get_settings)],
) -> RedirectResponse:
    """
    Initiate GitHub OAuth flow by redirecting to GitHub authorization page.
    Generates a CSRF state token for security.
    """
    # Clean up expired state tokens
    _cleanup_expired_states()

    # Generate cryptographically secure state token
    state = secrets.token_urlsafe(32)

    # Store state with expiration (5 minutes)
    oauth_states[state] = datetime.now(UTC) + timedelta(minutes=5)

    # Build GitHub authorization URL
    params = {
        "client_id": settings.github_client_id,
        "redirect_uri": settings.github_redirect_uri,
        "scope": settings.github_oauth_scope,
        "state": state,
    }
    auth_url = f"https://github.com/login/oauth/authorize?{urlencode(params)}"

    # Redirect to GitHub
    return RedirectResponse(url=auth_url, status_code=302)


@router.post("/github", response_model=Token)
async def github_oauth(
    callback: GitHubCallback,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> Token:
    """Exchange GitHub OAuth code for access token."""
    # Clean up expired state tokens before validation
    _cleanup_expired_states()

    # Validate state token (CSRF protection)
    if callback.state not in oauth_states:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or missing state parameter",
        )

    # Check if state token has expired
    if oauth_states[callback.state] < datetime.now(UTC):
        del oauth_states[callback.state]
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="State token expired",
        )

    # Delete state (single-use token)
    del oauth_states[callback.state]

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


@router.post(
    "/register", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED
)
async def register(
    request_data: RegisterRequest,
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    email_service: Annotated[EmailService, Depends(get_email_service)],
) -> RegisterResponse:
    """Register a new user with email and password."""
    auth_service = AuthService(db, settings)

    # Get IP address from request for rate limiting
    ip_address = request.client.host if request.client else None

    user, access_token, refresh_token = auth_service.register_user(
        email=request_data.email,
        password=request_data.password,
        username=request_data.username,
        ip_address=ip_address,
    )

    # Log auth action to all user's teams (if any)
    _log_auth_action(db, user.id, "register", request, "success")
    db.commit()

    # Set refresh token as httpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=not settings.debug,  # HTTPS only in production
        samesite="lax",
        max_age=settings.jwt_refresh_token_expire_days
        * 24
        * 60
        * 60,  # days to seconds
    )

    # Send welcome email (async, non-blocking)
    await email_service.send_welcome_email(user.email)

    return RegisterResponse(
        user_id=user.id,
        email=user.email,
        access_token=access_token,
    )


@router.post("/login", response_model=LoginResponse)
async def login(
    request_data: LoginRequest,
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> LoginResponse:
    """Login with email and password."""
    auth_service = AuthService(db, settings)

    # Get IP address from request
    ip_address = request.client.host if request.client else None

    user, access_token, refresh_token = auth_service.authenticate_user(
        email=request_data.email,
        password=request_data.password,
        ip_address=ip_address,
    )

    # Log auth action to all user's teams
    _log_auth_action(db, user.id, "login", request, "success")
    db.commit()

    # Set refresh token as httpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=not settings.debug,  # HTTPS only in production
        samesite="lax",
        max_age=settings.jwt_refresh_token_expire_days
        * 24
        * 60
        * 60,  # days to seconds
    )

    return LoginResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user={
            "id": user.id,
            "email": user.email,
            "is_active": user.is_active,
        },
    )


@router.post("/refresh", response_model=RefreshTokenResponse)
async def refresh_token(
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> RefreshTokenResponse:
    """Refresh access token using refresh token from httpOnly cookie."""
    auth_service = AuthService(db, settings)

    # Get refresh token from cookie only
    refresh_token_str = request.cookies.get("refresh_token")

    if not refresh_token_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token not provided",
        )

    new_access_token, new_refresh_token = auth_service.refresh_access_token(
        refresh_token_str=refresh_token_str
    )

    # Set new refresh token as httpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=new_refresh_token,
        httponly=True,
        secure=not settings.debug,
        samesite="lax",
        max_age=settings.jwt_refresh_token_expire_days * 24 * 60 * 60,
    )

    return RefreshTokenResponse(
        access_token=new_access_token,
        refresh_token=new_refresh_token,
    )


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
async def forgot_password(
    request_data: ForgotPasswordRequest,
    request: Request,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    email_service: Annotated[EmailService, Depends(get_email_service)],
) -> ForgotPasswordResponse:
    """Initiate password reset process."""
    auth_service = AuthService(db, settings)

    # Rate limit password reset requests by IP
    ip_address = request.client.host if request.client else None
    auth_service.check_password_reset_rate_limit(ip_address)
    auth_service.record_password_reset_attempt(request_data.email, ip_address)

    reset_token = auth_service.initiate_password_reset(email=request_data.email)

    if reset_token:
        # Send password reset email
        reset_url = f"{settings.frontend_url}/change-password"
        await email_service.send_password_reset_email(
            email=request_data.email,
            reset_token=reset_token,
            reset_url=reset_url,
        )

    # Always return success to prevent email enumeration
    return ForgotPasswordResponse(
        message="If the email exists, a password reset link has been sent."
    )


@router.post("/reset-password", response_model=ResetPasswordResponse)
async def reset_password(
    request: ResetPasswordRequest,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> ResetPasswordResponse:
    """Reset password using reset token."""
    auth_service = AuthService(db, settings)

    auth_service.reset_password(
        token=request.token,
        new_password=request.new_password,
    )

    return ResetPasswordResponse(
        message="Password has been reset successfully. Please login with your new password."
    )


@router.post("/revoke", response_model=RevokeTokenResponse)
async def revoke_token(
    request: RevokeTokenRequest,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> RevokeTokenResponse:
    """Revoke a refresh token (logout)."""
    auth_service = AuthService(db, settings)

    auth_service.revoke_refresh_token(refresh_token_str=request.refresh_token)

    return RevokeTokenResponse(message="Token has been revoked successfully.")


@router.post("/logout")
async def logout(
    current_user: CurrentUser,
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> dict[str, str]:
    """
    Logout user (revoke all refresh tokens).
    Note: Client should also discard access token.
    """
    auth_service = AuthService(db, settings)
    auth_service.revoke_all_user_tokens(user_id=current_user.id)

    # Log auth action to all user's teams
    _log_auth_action(db, current_user.id, "logout", request, "success")
    db.commit()

    # Clear refresh token cookie
    response.delete_cookie(key="refresh_token", samesite="lax")

    return {"message": "Successfully logged out"}


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: CurrentUser) -> User:
    """Get current authenticated user info."""
    return current_user
