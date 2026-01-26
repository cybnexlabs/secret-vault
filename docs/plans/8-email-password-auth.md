# Implementation Plan: Email/Password Authentication (Excluding Billing)

## Overview

Complete the email/password authentication system for the Secret Vault backend. The foundation is already in place (User model with password_hash, security utilities, JWT infrastructure). This plan adds registration, login, token refresh, password reset, and token revocation endpoints.

## Critical Files

1. **[backend/app/services/auth_service.py](backend/app/services/auth_service.py)** (NEW) - Core authentication business logic
2. **[backend/app/api/v1/auth.py](backend/app/api/v1/auth.py)** (UPDATE) - API endpoints
3. **[backend/app/schemas/auth.py](backend/app/schemas/auth.py)** (UPDATE) - Request/response schemas with validation
4. **[backend/alembic/versions/002_add_auth_tables.py](backend/alembic/versions/002_add_auth_tables.py)** (NEW) - Database migration
5. **[backend/app/core/security.py](backend/app/core/security.py)** (UPDATE) - Token generation utilities

## Implementation Steps

### Step 1: Database Schema (Migration)

Create migration: `alembic revision --autogenerate -m "Add authentication tables"`

Add three tables:

**1. refresh_tokens**
- id (PK), user_id (FK), token (unique, indexed)
- expires_at, revoked (bool), created_at, revoked_at
- Purpose: Store refresh tokens for secure token rotation

**2. password_reset_tokens**
- id (PK), user_id (FK), token (unique, indexed)
- expires_at, used (bool), created_at, used_at
- Purpose: Single-use, time-limited password reset tokens

**3. login_attempts**
- id (PK), email (indexed), ip_address, success (bool), attempted_at (indexed)
- Purpose: Rate limiting and security monitoring

Apply migration: `alembic upgrade head`

### Step 2: SQLAlchemy Models

**Create new models:**
- [backend/app/models/refresh_token.py](backend/app/models/refresh_token.py)
- [backend/app/models/password_reset_token.py](backend/app/models/password_reset_token.py)
- [backend/app/models/login_attempt.py](backend/app/models/login_attempt.py)

**Update [backend/app/models/user.py](backend/app/models/user.py):**
Add relationships to User model:
```python
refresh_tokens: Mapped[list["RefreshToken"]] = relationship(...)
password_reset_tokens: Mapped[list["PasswordResetToken"]] = relationship(...)
```

**Update [backend/app/models/__init__.py](backend/app/models/__init__.py):**
Import new models for Alembic discovery

### Step 3: Pydantic Schemas

**Update [backend/app/schemas/auth.py](backend/app/schemas/auth.py):**

Add schemas:
- `RegisterRequest` (email, password with validation)
- `RegisterResponse` (user_id, email, tokens)
- `LoginRequest` (email, password)
- `LoginResponse` (tokens, user info)
- `RefreshTokenResponse` (no request schema needed - token read from cookie)
- `ForgotPasswordRequest` / `ForgotPasswordResponse`
- `ResetPasswordRequest` (token, new_password with validation)
- `ResetPasswordResponse`
- `RevokeTokenRequest` / `RevokeTokenResponse`

**Password validation rules:**
- Minimum 8 characters
- At least one uppercase, lowercase, and number
- Use `@field_validator` decorator

### Step 4: Security Utilities

**Update [backend/app/core/security.py](backend/app/core/security.py):**

Add functions:
- `create_refresh_token()` - Generate secure random token (64 bytes, url-safe)
- `create_password_reset_token()` - Generate reset token (32 bytes)
- `create_refresh_token_expiration()` - 7 days from now
- `create_password_reset_expiration()` - 1 hour from now

**Update [backend/app/config.py](backend/app/config.py):**

Add settings:
```python
jwt_refresh_token_expire_days: int = 7
password_reset_token_expire_hours: int = 1
max_login_attempts: int = 5
login_attempt_window_minutes: int = 15
```

### Step 5: Email Service (Mock)

**Create [backend/app/core/email.py](backend/app/core/email.py):**

Mock email service that logs to console:
- `send_password_reset_email(email, reset_token, reset_url)` - Log reset link
- `send_welcome_email(email, name)` - Log welcome message

Ready for future SMTP integration without changing API endpoints.

### Step 6: Authentication Service Layer

**Create [backend/app/services/auth_service.py](backend/app/services/auth_service.py):**

`AuthService` class with methods:

1. **`check_rate_limit(email, ip_address)`** - Check failed login attempts in time window
2. **`record_login_attempt(email, ip_address, success)`** - Track login attempts
3. **`register_user(email, password)`** - Create user, generate tokens
4. **`authenticate_user(email, password, ip_address)`** - Verify credentials, generate tokens
5. **`refresh_access_token(refresh_token_str)`** - Token rotation: revoke old, create new
6. **`initiate_password_reset(email)`** - Create reset token (or None if user doesn't exist)
7. **`reset_password(token, new_password)`** - Validate token, update password, revoke all sessions
8. **`revoke_refresh_token(refresh_token_str)`** - Mark token as revoked
9. **`revoke_all_user_tokens(user_id)`** - Revoke all tokens for user (logout)

**Security features:**
- Rate limiting: 5 failed attempts per 15 minutes
- Token rotation on refresh
- All sessions invalidated on password reset
- Email enumeration prevention (same response for existing/non-existing users)

### Step 7: API Endpoints

**Update [backend/app/api/v1/auth.py](backend/app/api/v1/auth.py):**

Add endpoints (keep existing GitHub OAuth):

1. **POST /api/v1/auth/register**
   - Accept RegisterRequest
   - Call auth_service.register_user()
   - Send welcome email (async, non-blocking)
   - Return 201 with tokens

2. **POST /api/v1/auth/login**
   - Accept LoginRequest
   - Extract IP from request.client.host
   - Call auth_service.authenticate_user()
   - Return tokens and user info

3. **POST /api/v1/auth/refresh**
   - Read refresh token from httpOnly cookie (fallback to body for compatibility)
   - Call auth_service.refresh_access_token()
   - Set new refresh token in httpOnly cookie
   - Return new access token

4. **POST /api/v1/auth/forgot-password**
   - Accept ForgotPasswordRequest
   - Call auth_service.initiate_password_reset()
   - Send reset email if user exists
   - Always return success (prevent enumeration)

5. **POST /api/v1/auth/reset-password**
   - Accept ResetPasswordRequest
   - Call auth_service.reset_password()
   - Return success message

6. **POST /api/v1/auth/revoke**
   - Accept RevokeTokenRequest
   - Call auth_service.revoke_refresh_token()
   - Return success message

7. **POST /api/v1/auth/logout** (UPDATE existing)
   - Call auth_service.revoke_all_user_tokens()
   - Client also discards access token

**Dependency injection pattern:**
```python
db: Annotated[Session, Depends(get_db)]
settings: Annotated[Settings, Depends(get_settings)]
email_service: Annotated[EmailService, Depends(get_email_service)]
```

### Step 8: Environment Configuration

**Update [backend/.env.example](backend/.env.example):**

Add variables:
```env
JWT_REFRESH_TOKEN_EXPIRE_DAYS=7
PASSWORD_RESET_TOKEN_EXPIRE_HOURS=1
MAX_LOGIN_ATTEMPTS=5
LOGIN_ATTEMPT_WINDOW_MINUTES=15
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_EMAIL=noreply@secretvault.example.com
```

## Verification

After implementation, verify end-to-end:

### 1. Registration Flow
```bash
# Register new user
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "TestPass123"}'

# Expected: 201 status, tokens returned, welcome email logged
# Verify: User in database with hashed password
```

### 2. Login Flow
```bash
# Login with correct credentials
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "TestPass123"}'

# Expected: 200 status, tokens returned, login attempt recorded
# Verify: refresh_tokens table has entry
```

### 3. Rate Limiting
```bash
# Make 6 failed login attempts
for i in {1..6}; do
  curl -X POST http://localhost:8000/api/v1/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email": "test@example.com", "password": "wrong"}'
done

# Expected: First 5 return 401, 6th returns 429 (rate limited)
# Verify: login_attempts table has entries
```

### 4. Token Refresh Flow
```bash
# Refresh access token (using cookie - browser handles this automatically)
curl -X POST http://localhost:8000/api/v1/auth/refresh \
  --cookie "refresh_token=TOKEN_FROM_LOGIN"

# Expected: 200 status, new access token returned, new refresh token set in cookie
# Verify: Old refresh token revoked in database (revoked=true)
```

### 5. Password Reset Flow
```bash
# Request password reset
curl -X POST http://localhost:8000/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# Expected: 200 status, reset email logged with token
# Verify: password_reset_tokens table has entry

# Reset password
curl -X POST http://localhost:8000/api/v1/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token": "RESET_TOKEN", "new_password": "NewPass123"}'

# Expected: 200 status, success message
# Verify: User password_hash updated, token marked as used, all refresh_tokens revoked

# Try to login with new password
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "NewPass123"}'

# Expected: 200 status, tokens returned
```

### 6. Token Revocation
```bash
# Revoke refresh token
curl -X POST http://localhost:8000/api/v1/auth/revoke \
  -H "Content-Type: application/json" \
  -d '{"refresh_token": "TOKEN"}'

# Expected: 200 status
# Verify: Token revoked in database

# Try to use revoked token
curl -X POST http://localhost:8000/api/v1/auth/refresh \
  --cookie "refresh_token=TOKEN"

# Expected: 401 unauthorized
```

### 7. Logout Flow
```bash
# Login twice to create multiple tokens
# ... login calls ...

# Logout
curl -X POST http://localhost:8000/api/v1/auth/logout \
  -H "Authorization: Bearer ACCESS_TOKEN"

# Expected: 200 status
# Verify: All user's refresh_tokens marked as revoked
```

### 8. Password Validation
```bash
# Try weak passwords
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test2@example.com", "password": "weak"}'

# Expected: 422 validation error (too short)

curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test2@example.com", "password": "alllowercase123"}'

# Expected: 422 validation error (no uppercase)
```

### 9. Security Checks
```bash
# Verify password is hashed in database
psql $DATABASE_URL -c "SELECT email, password_hash FROM users WHERE email='test@example.com';"

# Expected: password_hash is bcrypt hash, not plaintext

# Verify tokens are unique and random
psql $DATABASE_URL -c "SELECT token FROM refresh_tokens LIMIT 5;"

# Expected: Long random strings

# Verify email enumeration prevention
curl -X POST http://localhost:8000/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "nonexistent@example.com"}'

# Expected: Same success message as for existing users
```

### 10. Access Token Protection
```bash
# Try to access protected endpoint without token
curl http://localhost:8000/api/v1/secrets

# Expected: 401 unauthorized

# Try with valid token
curl http://localhost:8000/api/v1/secrets \
  -H "Authorization: Bearer ACCESS_TOKEN"

# Expected: 200 status, secrets returned
```

## Security Features

1. **Password Security**
   - Bcrypt hashing with automatic salt
   - Minimum 8 characters, mixed case, numbers
   - Never stored in plaintext

2. **Token Security**
   - Short-lived access tokens (30 min) returned in response body
   - Long-lived refresh tokens (7 days) stored in httpOnly cookies
   - Token rotation on refresh (old token invalidated)
   - Secure random generation (secrets.token_urlsafe)
   - Cookies: httpOnly, secure (HTTPS in prod), samesite=lax

3. **Rate Limiting**
   - 5 failed login attempts per 15 minutes
   - IP and email based tracking
   - Prevents brute force attacks

4. **Password Reset Security**
   - Time-limited tokens (1 hour)
   - Single-use tokens
   - All sessions invalidated on reset
   - Email enumeration prevention

5. **Session Management**
   - Refresh token revocation
   - Logout revokes all tokens
   - Cascade deletion on user removal

## File Summary

### New Files (8)
- `backend/alembic/versions/002_add_auth_tables.py` - Migration
- `backend/app/models/refresh_token.py` - RefreshToken model
- `backend/app/models/password_reset_token.py` - PasswordResetToken model
- `backend/app/models/login_attempt.py` - LoginAttempt model
- `backend/app/core/email.py` - Mock email service
- `backend/app/services/__init__.py` - Services package
- `backend/app/services/auth_service.py` - Authentication business logic

### Modified Files (6)
- `backend/app/models/user.py` - Add token relationships
- `backend/app/models/__init__.py` - Import new models
- `backend/app/schemas/auth.py` - Add auth schemas
- `backend/app/core/security.py` - Add token functions
- `backend/app/config.py` - Add settings
- `backend/app/api/v1/auth.py` - Add endpoints
- `backend/.env.example` - Add environment variables

## API Endpoints Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/auth/register` | Register new user | No |
| POST | `/api/v1/auth/login` | Login with email/password | No |
| POST | `/api/v1/auth/refresh` | Refresh access token | No |
| POST | `/api/v1/auth/forgot-password` | Request password reset | No |
| POST | `/api/v1/auth/reset-password` | Reset password | No |
| POST | `/api/v1/auth/revoke` | Revoke refresh token | No |
| POST | `/api/v1/auth/logout` | Logout (revoke all tokens) | Yes |
| POST | `/api/v1/auth/github` | GitHub OAuth (existing) | No |
| GET | `/api/v1/auth/me` | Get current user (existing) | Yes |

## Notes

- Email service is mocked (logs to console) - ready for SMTP integration later
- No Redis dependency - database-based token storage
- Rate limiting uses database - can be upgraded to Redis later
- Email enumeration prevented by returning same responses
- Token rotation implemented for security best practices
- All endpoints follow existing FastAPI patterns (dependency injection, HTTPException)
