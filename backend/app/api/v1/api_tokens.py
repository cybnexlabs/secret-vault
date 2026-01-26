from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.schemas.api_token import (
    ApiTokenResponse,
    CreateApiTokenRequest,
    CreateApiTokenResponse,
    ListApiTokensResponse,
    RevokeApiTokenRequest,
    RevokeApiTokenResponse,
    UpdateApiTokenRequest,
)
from app.services.api_token_service import ApiTokenService

router = APIRouter()


@router.post("/", response_model=CreateApiTokenResponse, status_code=status.HTTP_201_CREATED)
async def create_api_token(
    request: CreateApiTokenRequest,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> CreateApiTokenResponse:
    """
    Create a new API token for integration purposes.
    The full token is only shown once at creation time.
    """
    service = ApiTokenService(db)
    token_model, raw_token = service.create_token(
        user_id=current_user.id,
        request=request,
    )

    return CreateApiTokenResponse(
        id=token_model.id,
        user_id=token_model.user_id,
        name=token_model.name,
        description=token_model.description,
        token=raw_token,
        token_prefix=token_model.token_prefix,
        scopes=token_model.scopes,
        expires_at=token_model.expires_at,
        created_at=token_model.created_at,
    )


@router.get("/", response_model=ListApiTokensResponse)
async def list_api_tokens(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    include_revoked: bool = False,
) -> ListApiTokensResponse:
    """
    List all API tokens for the current user.
    By default, only active tokens are returned.
    """
    service = ApiTokenService(db)

    if include_revoked:
        tokens = service.list_all_tokens(user_id=current_user.id)
    else:
        tokens = service.list_tokens(user_id=current_user.id)

    return ListApiTokensResponse(
        tokens=[ApiTokenResponse.model_validate(token) for token in tokens],
        total=len(tokens),
    )


@router.get("/{token_id}", response_model=ApiTokenResponse)
async def get_api_token(
    token_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> ApiTokenResponse:
    """Get details of a specific API token."""
    service = ApiTokenService(db)
    token = service.get_token_by_id(token_id=token_id, user_id=current_user.id)

    return ApiTokenResponse.model_validate(token)


@router.patch("/{token_id}", response_model=ApiTokenResponse)
async def update_api_token(
    token_id: int,
    request: UpdateApiTokenRequest,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> ApiTokenResponse:
    """Update an API token's metadata (name, description, scopes)."""
    service = ApiTokenService(db)
    token = service.update_token(
        token_id=token_id,
        user_id=current_user.id,
        request=request,
    )

    return ApiTokenResponse.model_validate(token)


@router.delete("/{token_id}", response_model=RevokeApiTokenResponse)
async def revoke_api_token(
    token_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> RevokeApiTokenResponse:
    """Revoke an API token."""
    service = ApiTokenService(db)
    service.revoke_token(token_id=token_id, user_id=current_user.id)

    return RevokeApiTokenResponse()


@router.post("/revoke", response_model=RevokeApiTokenResponse)
async def revoke_api_token_by_id(
    request: RevokeApiTokenRequest,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> RevokeApiTokenResponse:
    """Revoke an API token by token ID."""
    service = ApiTokenService(db)
    service.revoke_token(token_id=request.token_id, user_id=current_user.id)

    return RevokeApiTokenResponse()


@router.post("/cleanup", status_code=status.HTTP_200_OK)
async def cleanup_expired_tokens(
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> dict[str, int]:
    """
    Cleanup expired tokens by marking them as revoked.
    Only accessible by authenticated users (for their own tokens).
    """
    service = ApiTokenService(db)
    count = service.cleanup_expired_tokens()

    return {"cleaned_up": count}
