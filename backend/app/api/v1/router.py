from fastapi import APIRouter

from app.api.v1 import audit_logs, auth, secret_logs, secrets, teams, users

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(secrets.router, prefix="/secrets", tags=["secrets"])
api_router.include_router(teams.router, prefix="/teams", tags=["teams"])
api_router.include_router(audit_logs.router, prefix="/audit-logs", tags=["audit-logs"])
api_router.include_router(
    secret_logs.router, prefix="/secret-logs", tags=["secret-logs"]
)
api_router.include_router(users.router, prefix="/users", tags=["users"])
