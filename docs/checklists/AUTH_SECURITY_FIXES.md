# Authentication Security Fixes — Critical Issues

## Executive Summary

| Issue | Severity | Status | Impact |
|-------|----------|--------|--------|
| Refresh token exposed in API response | 🔴 Critical | ❌ Not Fixed | Token visible in logs/network traffic |
| OAuth state parameter not validated | 🔴 Critical | ❌ Not Fixed | CSRF vulnerability in OAuth flow |
| Audit logs exclude team owners | 🟡 Medium | ❌ Not Fixed | Permission inconsistency |
| CORS allows all methods/headers | 🟡 Medium | ❌ Not Fixed | Potential CSRF exposure |
| Hardcoded localhost URLs | 🟡 Medium | ❌ Not Fixed | Production deployment blocker |

---

## 🔴 Critical Priority Fixes

### 1. Remove Refresh Token from API Response Body

**File:** [backend/app/api/v1/auth.py](../../backend/app/api/v1/auth.py)

**Issue:**
Refresh tokens are being sent in both the response body AND httpOnly cookie. This violates OAuth2 best practices and exposes sensitive tokens to:
- Browser network logs
- API monitoring tools
- Browser history (if URL logged)
- Client-side JavaScript code

**Current Code (Lines 262-265):**
```python
class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str  # ⚠️ SHOULD NOT BE HERE
    token_type: str
    user: dict

class RefreshTokenResponse(BaseModel):
    access_token: str
    refresh_token: str  # ⚠️ SHOULD NOT BE HERE
    token_type: str
```

**Fix Required:**
```python
# ✅ Correct implementation
class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict
    # refresh_token removed - only sent via httpOnly cookie

class RefreshTokenResponse(BaseModel):
    access_token: str
    token_type: str
    # refresh_token removed - only sent via httpOnly cookie
```

**Affected Endpoints:**
- `POST /api/v1/auth/login` (line ~135)
- `POST /api/v1/auth/register` (line ~170)
- `POST /api/v1/auth/github` (line ~133)
- `POST /api/v1/auth/refresh` (line ~242)

**Steps to Fix:**
1. ✅ Update `LoginResponse` schema - remove `refresh_token` field
2. ✅ Update `RefreshTokenResponse` schema - remove `refresh_token` field
3. ✅ Verify all auth endpoints still set httpOnly cookie
4. ✅ Test frontend still works with refresh flow
5. ✅ Update frontend to expect no `refresh_token` in response

**Testing:**
```bash
# After fix, verify token NOT in response body
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password"}' \
  -c cookies.txt

# Expected: Response should NOT contain refresh_token field
# Expected: cookies.txt should contain refresh_token cookie

# Verify refresh still works
curl -X POST http://localhost:8000/api/v1/auth/refresh \
  -b cookies.txt \
  -c cookies.txt

# Expected: New access token returned
# Expected: New refresh token in cookie only
```

**Related Files:**
- [frontend/src/features/auth/api/auth-api.ts](../../frontend/src/features/auth/api/auth-api.ts) - May reference refresh_token
- [frontend/src/features/auth/stores/auth-store.ts](../../frontend/src/features/auth/stores/auth-store.ts) - Verify not storing refresh_token

---

### 2. Implement OAuth State Parameter Validation

**File:** [backend/app/api/v1/auth.py](../../backend/app/api/v1/auth.py)

**Issue:**
GitHub OAuth flow accepts a `state` parameter but never validates it. This allows CSRF attacks where an attacker can trick a victim into authenticating with the attacker's GitHub account.

**Current Code (Lines 33-133):**
```python
class GitHubCallback(BaseModel):
    code: str
    state: Optional[str] = None  # ⚠️ Accepted but never validated

@router.post("/github", response_model=LoginResponse)
async def github_oauth(
    callback: GitHubCallback,
    db: Session = Depends(get_db),
):
    # No state validation happens here ⚠️
    # Direct code exchange without CSRF protection
```

**Attack Scenario:**
1. Attacker starts OAuth flow with their GitHub account
2. Attacker captures the callback URL with `code` parameter
3. Attacker tricks victim into visiting the callback URL
4. Victim's session now linked to attacker's GitHub account

**Fix Required:**

```python
# 1. Add state generation endpoint
@router.get("/github/authorize-url")
async def get_github_authorize_url(
    request: Request,
):
    """Generate GitHub OAuth URL with CSRF state token."""
    import secrets

    # Generate random state token
    state = secrets.token_urlsafe(32)

    # Store state in session or database with expiration
    # Option A: Session (if using session middleware)
    request.session["oauth_state"] = state
    request.session["oauth_state_expires"] = (
        datetime.utcnow() + timedelta(minutes=10)
    ).isoformat()

    # Option B: Database (more scalable)
    # Create oauth_states table with: state, expires_at, user_session_id

    # Build GitHub OAuth URL
    github_url = (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={settings.github_client_id}"
        f"&redirect_uri={settings.github_redirect_uri}"
        f"&scope=user:email"
        f"&state={state}"
    )

    return {"authorize_url": github_url, "state": state}


# 2. Validate state in callback
@router.post("/github", response_model=LoginResponse)
async def github_oauth(
    callback: GitHubCallback,
    request: Request,
    db: Session = Depends(get_db),
):
    # ✅ Validate state parameter
    if not callback.state:
        raise HTTPException(
            status_code=400,
            detail="Missing state parameter"
        )

    # Option A: Validate against session
    stored_state = request.session.get("oauth_state")
    state_expires = request.session.get("oauth_state_expires")

    if not stored_state or stored_state != callback.state:
        raise HTTPException(
            status_code=400,
            detail="Invalid state parameter - possible CSRF attack"
        )

    if state_expires:
        expires_dt = datetime.fromisoformat(state_expires)
        if datetime.utcnow() > expires_dt:
            raise HTTPException(
                status_code=400,
                detail="State parameter expired"
            )

    # Clear used state (one-time use)
    request.session.pop("oauth_state", None)
    request.session.pop("oauth_state_expires", None)

    # Option B: Validate against database
    # oauth_state = db.query(OAuthState).filter(
    #     OAuthState.state == callback.state,
    #     OAuthState.expires_at > datetime.utcnow()
    # ).first()
    # if not oauth_state:
    #     raise HTTPException(status_code=400, detail="Invalid state")
    # db.delete(oauth_state)  # One-time use
    # db.commit()

    # Continue with existing GitHub OAuth flow...
```

**Steps to Fix:**
1. ✅ Choose state storage method (session vs database)
2. ✅ Create `/auth/github/authorize-url` endpoint to generate state
3. ✅ Add state validation to `/auth/github` callback
4. ✅ Update frontend to call authorize-url first, then redirect
5. ✅ Add cleanup job to remove expired states (if using database)
6. ✅ Add migration for oauth_states table (if using database)

**Database Migration (if needed):**
```python
# alembic/versions/xxx_add_oauth_states.py
def upgrade():
    op.create_table(
        'oauth_states',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('state', sa.String(255), unique=True, nullable=False, index=True),
        sa.Column('expires_at', sa.DateTime(), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.func.now()),
    )

    # Index for cleanup queries
    op.create_index('ix_oauth_states_expires_at', 'oauth_states', ['expires_at'])
```

**Frontend Update:**
```typescript
// frontend/src/features/auth/api/auth-api.ts

// Before redirecting to GitHub:
export const initiateGitHubLogin = async () => {
  // Get authorize URL with state from backend
  const response = await apiClient.get('/auth/github/authorize-url');
  const { authorize_url } = response.data;

  // Redirect to GitHub
  window.location.href = authorize_url;
};

// Callback handler remains the same:
export const handleGitHubCallback = async (code: string, state: string) => {
  return apiClient.post('/auth/github', { code, state });
};
```

**Testing:**
```bash
# 1. Get authorize URL with state
curl http://localhost:8000/api/v1/auth/github/authorize-url
# Expected: {"authorize_url": "https://github.com/...", "state": "random_string"}

# 2. Try callback without state
curl -X POST http://localhost:8000/api/v1/auth/github \
  -H "Content-Type: application/json" \
  -d '{"code": "test_code"}'
# Expected: 400 Bad Request - Missing state parameter

# 3. Try callback with invalid state
curl -X POST http://localhost:8000/api/v1/auth/github \
  -H "Content-Type: application/json" \
  -d '{"code": "test_code", "state": "invalid_state"}'
# Expected: 400 Bad Request - Invalid state parameter

# 4. Try callback with expired state (wait 11 minutes)
# Expected: 400 Bad Request - State parameter expired

# 5. Try reusing same state twice
# Expected: 400 Bad Request on second attempt
```

---

## 🟡 Medium Priority Fixes

### 3. Fix Audit Log Permission Check

**File:** [backend/app/api/v1/audit_logs.py](../../backend/app/api/v1/audit_logs.py)

**Issue:**
Audit logs endpoint only allows users with `role == "admin"`, but excludes team owners. This is inconsistent with other endpoints where team owners have full access.

**Current Code (Line 29):**
```python
@router.get("/", response_model=List[AuditLogResponse])
async def get_audit_logs(
    team_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == current_user.id
    ).first()

    if not member or member.role != "admin":  # ⚠️ Excludes team owner
        raise HTTPException(
            status_code=403,
            detail="Only team admins can view audit logs"
        )
```

**Fix Required:**
```python
@router.get("/", response_model=List[AuditLogResponse])
async def get_audit_logs(
    team_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Get team and member info
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == current_user.id
    ).first()

    # ✅ Allow both team owner and admin role
    is_owner = team.owner_id == current_user.id
    is_admin = member and member.role == "admin"

    if not (is_owner or is_admin):
        raise HTTPException(
            status_code=403,
            detail="Only team owners and admins can view audit logs"
        )

    # Rest of the function...
```

**Testing:**
```bash
# Test 1: Team owner (not admin role) should access logs
# Create team, don't assign admin role, try to get logs
# Expected: 200 OK with audit logs

# Test 2: Admin role member should access logs
# Expected: 200 OK with audit logs

# Test 3: Developer/Viewer should be denied
# Expected: 403 Forbidden
```

---

### 4. Restrict CORS Configuration

**File:** [backend/app/main.py](../../backend/app/main.py)

**Issue:**
CORS is configured to allow all HTTP methods and headers from allowed origins. This is overly permissive and can expose the API to certain attack vectors.

**Current Code (Lines 69-70):**
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],  # ⚠️ Too permissive
    allow_headers=["*"],  # ⚠️ Too permissive
)
```

**Fix Required:**
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        # Add production domains from environment
        *settings.allowed_origins  # e.g., ["https://app.example.com"]
    ],
    allow_credentials=True,
    # ✅ Explicit methods only
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    # ✅ Explicit headers only
    allow_headers=[
        "Content-Type",
        "Authorization",
        "Accept",
        "Origin",
        "X-Requested-With",
    ],
    max_age=600,  # Cache preflight requests for 10 minutes
)
```

**Config Update:**
```python
# backend/app/config.py
class Settings(BaseSettings):
    # ... existing settings ...

    # Add production domains
    allowed_origins: List[str] = Field(
        default_factory=lambda: [],
        description="Additional CORS origins for production"
    )

    class Config:
        env_file = ".env"
        env_prefix = "APP_"
```

**Environment Variable:**
```bash
# .env.production
APP_ALLOWED_ORIGINS=["https://app.example.com","https://api.example.com"]
```

---

### 5. Make Password Reset URL Configurable

**File:** [backend/app/api/v1/auth.py](../../backend/app/api/v1/auth.py)

**Issue:**
Password reset email contains hardcoded `localhost` URL that won't work in production.

**Current Code (Line 283):**
```python
reset_url = "http://localhost:3000/reset-password"  # ⚠️ Hardcoded
reset_link = f"{reset_url}?token={reset_token}"
```

**Fix Required:**
```python
# backend/app/config.py
class Settings(BaseSettings):
    # ... existing settings ...

    frontend_url: str = Field(
        default="http://localhost:3000",
        description="Frontend URL for email links"
    )

# backend/app/api/v1/auth.py
from app.config import settings

@router.post("/request-password-reset")
async def request_password_reset(request: PasswordResetRequest, db: Session = Depends(get_db)):
    # ... existing code ...

    # ✅ Use configurable URL
    reset_link = f"{settings.frontend_url}/reset-password?token={reset_token}"

    # Send email with reset_link...
```

**Environment Variable:**
```bash
# .env.production
APP_FRONTEND_URL=https://app.example.com
```

---

## Testing Checklist

After implementing fixes, verify:

### Refresh Token Security
- [ ] Login response does NOT contain `refresh_token` field in body
- [ ] Login response DOES set `refresh_token` httpOnly cookie
- [ ] Refresh endpoint does NOT return `refresh_token` in body
- [ ] Refresh endpoint DOES set new `refresh_token` httpOnly cookie
- [ ] Frontend refresh flow still works correctly
- [ ] Network logs show no refresh token exposure

### OAuth State Validation
- [ ] Cannot complete OAuth without state parameter
- [ ] Cannot use invalid state parameter
- [ ] Cannot reuse state parameter (one-time use)
- [ ] State expires after 10 minutes
- [ ] Expired state cannot be used
- [ ] Frontend initiates OAuth with state

### Audit Log Permissions
- [ ] Team owner can access audit logs
- [ ] Admin role can access audit logs
- [ ] Developer role cannot access audit logs
- [ ] Viewer role cannot access audit logs
- [ ] Non-member cannot access audit logs

### CORS Configuration
- [ ] OPTIONS requests work correctly
- [ ] Allowed methods are explicit (no *)
- [ ] Allowed headers are explicit (no *)
- [ ] Production domains work
- [ ] Unknown domains are blocked

### Configuration
- [ ] Password reset URL uses production domain
- [ ] Email links work in production
- [ ] Environment variables are documented
- [ ] .env.example updated

---

## Deployment Checklist

Before deploying to production:

1. ✅ All critical fixes implemented and tested
2. ✅ Environment variables set in production
3. ✅ Database migrations run (if oauth_states table added)
4. ✅ Frontend updated to match backend changes
5. ✅ Security testing performed
6. ✅ HTTPS enabled and enforced
7. ✅ Monitor logs for auth errors
8. ✅ Test OAuth flow in production with real GitHub app

---

## Related Checklists

- [AUTH_PRE_PRODUCTION.md](./AUTH_PRE_PRODUCTION.md) - Full pre-production security audit
- [AUTH_COMPLIANCE.md](./AUTH_COMPLIANCE.md) - OAuth2/OIDC compliance checklist
- [PHASE_1_VAULT_CORE.md](./PHASE_1_VAULT_CORE.md) - Overall implementation status
