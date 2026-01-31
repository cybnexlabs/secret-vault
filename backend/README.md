# SecretVault Backend

FastAPI backend for SecretVault - a secure secrets management application.

## Prerequisites

- Python 3.12+
- PostgreSQL 15+
- Docker (optional, for containerized development)

## Local Development Setup

### 1. Create Virtual Environment

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# On macOS/Linux:
source .venv/bin/activate

# On Windows:
.\.venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
```

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `SECRET_KEY` - Application secret key
- `JWT_SECRET_KEY` - JWT signing key
- `JWT_REFRESH_TOKEN_EXPIRE_DAYS` - Refresh token expiration (default: 7)
- `PASSWORD_RESET_TOKEN_EXPIRE_HOURS` - Reset token expiration (default: 1)
- `GITHUB_CLIENT_ID` - GitHub OAuth app client ID
- `GITHUB_CLIENT_SECRET` - GitHub OAuth app client secret
- `MASTER_KEY` - 32-byte hex-encoded encryption key
- `MAX_LOGIN_ATTEMPTS` - Rate limit for login attempts (default: 5)
- `LOGIN_ATTEMPT_WINDOW_MINUTES` - Rate limit window (default: 15)
- `RATE_LIMIT_ENABLED` - Enable global rate limiting (default: true)
- `RATE_LIMIT_PER_MINUTE` - Requests per minute per IP (default: 100)
- `RATE_LIMIT_STORAGE_URI` - Storage backend for rate limiting (default: memory://, production: redis://localhost:6379)

### 4. Setup Database

```bash
# Start PostgreSQL (if using Docker)
docker run -d \
  --name secretvault-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=secretvault \
  -p 5432:5432 \
  postgres:15-alpine

# Run migrations
alembic upgrade head
```

### 5. Run Development Server

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.

## Docker Development

### Using Docker Compose

From the **project root**:

```bash
# Start all services (frontend, backend, database)
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

### Build Production Image

```bash
docker build -t secretvault-api .
```

## Code Quality

This project uses [Ruff](https://docs.astral.sh/ruff/) for linting/formatting and [mypy](https://mypy.readthedocs.io/) for type checking.

### Linting

```bash
# Check for issues
ruff check app/

# Auto-fix issues
ruff check app/ --fix
```

### Formatting

```bash
# Format code
ruff format app/

# Check formatting without changes
ruff format app/ --check
```

### Type Checking

```bash
mypy app/
```

### Run All Checks

```bash
ruff check app/ && ruff format app/ --check && mypy app/
```

Configuration is in `pyproject.toml`.

## API Documentation

Once the server is running:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- OpenAPI JSON: `http://localhost:8000/api/v1/openapi.json`

## API Endpoints

### Quick Reference Table

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| **Authentication** |
| POST | `/api/v1/auth/register` | Register new user | No |
| POST | `/api/v1/auth/login` | Login with credentials | No |
| POST | `/api/v1/auth/refresh` | Refresh access token | Refresh token |
| POST | `/api/v1/auth/forgot-password` | Request password reset | No |
| POST | `/api/v1/auth/reset-password` | Reset password with token | No |
| POST | `/api/v1/auth/revoke` | Revoke refresh token | Yes |
| POST | `/api/v1/auth/logout` | Logout (revoke all tokens) | Yes |
| POST | `/api/v1/auth/github` | GitHub OAuth login | No |
| GET | `/api/v1/auth/me` | Get current user info | Yes |
| **Users** |
| GET | `/api/v1/users/me` | Get extended profile | Yes |
| PUT | `/api/v1/users/me` | Update profile | Yes |
| PUT | `/api/v1/users/me/password` | Change password | Yes |
| DELETE | `/api/v1/users/me` | Delete account | Yes |
| **Secrets** |
| GET | `/api/v1/secrets` | List all secrets | Yes |
| POST | `/api/v1/secrets` | Create secret | Yes |
| GET | `/api/v1/secrets/{id}` | Get secret (decrypted) | Yes (team member) |
| PUT | `/api/v1/secrets/{id}` | Update secret | Yes (team member) |
| DELETE | `/api/v1/secrets/{id}` | Delete secret | Yes (team member) |
| POST | `/api/v1/secrets/{id}/rotate` | Rotate secret | Yes (team member) |
| **Teams** |
| GET | `/api/v1/teams` | List teams | Yes |
| POST | `/api/v1/teams` | Create team | Yes |
| GET | `/api/v1/teams/{id}` | Get team details | Yes (team member) |
| PUT | `/api/v1/teams/{id}` | Update team | Yes (owner/admin) |
| POST | `/api/v1/teams/{id}/members` | Add team member | Yes (owner/admin) |
| DELETE | `/api/v1/teams/{id}/members/{user_id}` | Remove member | Yes (owner/admin) |
| **Audit Logs** |
| GET | `/api/v1/audit-logs` | List audit logs (with filtering/sorting) | Yes (admin) |
| GET | `/api/v1/audit-logs/{secret_id}` | Secret-specific logs | Yes (team member) |

### Planned Endpoints (Implementation in Progress)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| **Secret Versioning** |
| GET | `/api/v1/secrets/{id}/versions` | Get version history | Yes (team member) |
| POST | `/api/v1/secrets/{id}/rollback` | Rollback to version | Yes (team member) |
| **Secret Logs** |
| GET | `/api/v1/secret-logs` | List secret logs | Yes (admin) |
| GET | `/api/v1/secret-logs/export` | Export logs (CSV/JSON/SIEM) | Yes (admin) |
| GET | `/api/v1/secret-logs/verify-chain` | Verify log integrity | Yes (admin) |

---

### Authentication (`/api/v1/auth`)

#### Email/Password Authentication
- `POST /register` - Register new user with email/password
- `POST /login` - Login with email/password (returns access + refresh tokens)
- `POST /refresh` - Refresh access token using refresh token
- `POST /forgot-password` - Request password reset email
- `POST /reset-password` - Reset password with token from email
- `POST /revoke` - Revoke a specific refresh token
- `POST /logout` - Logout (revoke all refresh tokens for current user)

#### OAuth Authentication
- `POST /github` - GitHub OAuth login

#### User Info
- `GET /me` - Get current authenticated user info

### Users (`/api/v1/users`)
- `GET /me` - Get current user's extended profile (includes team count)
- `PUT /me` - Update current user's profile (github_username, avatar_url)
- `PUT /me/password` - Change password (requires current password verification)
- `DELETE /me` - Delete (soft delete) user account (requires password + confirmation)

### Secrets (`/api/v1/secrets`)

#### CRUD Operations
- `GET /` - List all secrets for user's teams
- `POST /` - Create a new secret (encrypted)
- `GET /{id}` - Get secret details (decrypted value)
- `PUT /{id}` - Update secret (creates new version)
- `DELETE /{id}` - Delete secret permanently

#### Secret Operations
- `POST /{id}/rotate` - Rotate secret value (generates new version)

#### Versioning (Planned)
- `GET /{id}/versions` - Get version history for secret
- `POST /{id}/rollback` - Rollback secret to specific version

### Teams (`/api/v1/teams`)

#### Team Management
- `GET /` - List all teams for current user
- `POST /` - Create new team (creator becomes owner)
- `GET /{id}` - Get team details with members list
- `PUT /{id}` - Update team name (owner/admin only)

#### Team Members
- `POST /{id}/members` - Add member to team (owner/admin only)
- `DELETE /{id}/members/{user_id}` - Remove member from team (owner/admin only)

### Audit Logs (`/api/v1/audit-logs`)
- `GET /` - List audit logs for team with server-side filtering/sorting (admin only)
  - Query params: `team_id`, `action`, `sort_order`, `from_date`, `to_date`, `skip`, `limit`
  - Returns: `{"data": [...], "total": N}` with pagination info
- `GET /{secret_id}` - Get audit logs for specific secret (team member access)

### Secret Logs (`/api/v1/secret-logs`) - Planned

#### Log Retrieval
- `GET /` - List secret-specific logs with filtering (admin only)
  - Query params: `team_id`, `secret_id`, `action`, `start_date`, `end_date`, `skip`, `limit`
- `GET /export` - Export secret logs in various formats (admin only)
  - Query params: `team_id`, `format` (csv/json/siem), `start_date`, `end_date`

#### Log Verification
- `GET /verify-chain` - Verify cryptographic hash chain integrity (admin only)
  - Query params: `team_id`

## Scheduled Tasks

The backend includes automated scheduled tasks using [supercronic](https://github.com/aptible/supercronic):

### Audit Log Anonymization
- **Schedule**: Daily at 2:00 AM UTC
- **Purpose**: Anonymize PII (IP addresses, user agents) in audit logs older than 90 days
- **GDPR Compliance**: Implements data minimization and storage limitation principles

The cron job is automatically started when the backend container runs (see [crontab](crontab) and [start.sh](start.sh)).

### Manual Trigger (Development/Testing)
You can run the anonymization script directly for testing:

```bash
# From backend directory
python -m app.tasks.anonymize_audit_logs
```

## Database Migrations

```bash
# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1
```

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   └── v1/           # API routes
│   ├── core/             # Security, encryption, email
│   ├── db/               # Database setup
│   ├── models/           # SQLAlchemy models
│   ├── schemas/          # Pydantic schemas
│   ├── services/         # Business logic services
│   ├── config.py         # Settings
│   └── main.py           # FastAPI app
├── alembic/              # Database migrations
├── tests/                # Test suite
├── Dockerfile
└── requirements.txt
```

## Authentication Features

### Password Security
- Bcrypt password hashing with automatic salting
- Password strength validation (8+ characters, uppercase, lowercase, number)
- Passwords never stored in plaintext

### Token Management
- JWT access tokens (short-lived: 30 minutes)
- Refresh tokens (long-lived: 7 days)
- Token rotation on refresh (old token automatically revoked)
- Secure random token generation

### Security Features
- **Global Rate Limiting**: 100 requests per minute per IP address (configurable)
- **Database-based Rate Limiting**: 5 failed login attempts per 15 minutes
- Email enumeration prevention
- Single-use password reset tokens (1 hour expiration)
- All sessions invalidated on password reset
- IP-based login tracking

### Email Integration
- Mock email service for development (logs to console)
- Ready for SMTP integration in production
- Password reset emails with secure tokens
- Welcome emails on registration

## Rate Limiting

SecretVault implements **two layers of rate limiting** to protect against abuse:

### 1. Global Rate Limiting (SlowAPI)
Applied to **all API endpoints** by default to prevent abuse and DoS attacks.

**Configuration** (via environment variables):
- `RATE_LIMIT_ENABLED` - Enable/disable global rate limiting (default: `true`)
- `RATE_LIMIT_PER_MINUTE` - Requests per minute per IP (default: `100`)
- `RATE_LIMIT_STORAGE_URI` - Storage backend:
  - Development: `memory://` (in-memory, not shared across workers)
  - Production: `redis://localhost:6379` (persistent, shared across workers)

**How it works**:
- Rate limiting is applied **per IP address** (extracted from `X-Forwarded-For` or remote address)
- Default limit: **100 requests per minute** per IP
- When limit exceeded: Returns **429 Too Many Requests** status
- Limits can be overridden per endpoint using decorators

**Example - Custom rate limit for specific endpoint**:
```python
from app.main import limiter

@router.get("/expensive-operation")
@limiter.limit("10/minute")
async def expensive_operation(request: Request):
    # This endpoint limited to 10 requests per minute
    return {"status": "ok"}
```

### 2. Database-based Rate Limiting
Applied to **specific authentication endpoints** for enhanced security.

**Protected endpoints**:
- Login: 5 attempts per user per 15 minutes
- Login (per IP): 20 attempts per IP per 15 minutes
- Signup (per IP): 5 attempts per IP per 60 minutes
- Password reset (per IP): 3 attempts per IP per 15 minutes

**Configuration** (via environment variables):
- `MAX_LOGIN_ATTEMPTS` - Login attempts per user (default: `5`)
- `LOGIN_ATTEMPT_WINDOW_MINUTES` - Window for login attempts (default: `15`)
- `MAX_LOGIN_ATTEMPTS_PER_IP` - Login attempts per IP (default: `20`)
- `MAX_SIGNUP_ATTEMPTS_PER_IP` - Signup attempts per IP (default: `5`)
- `SIGNUP_ATTEMPT_WINDOW_MINUTES` - Window for signup attempts (default: `60`)
- `MAX_PASSWORD_RESET_ATTEMPTS_PER_IP` - Reset attempts per IP (default: `3`)
- `PASSWORD_RESET_ATTEMPT_WINDOW_MINUTES` - Window for reset attempts (default: `15`)

**How it works**:
- Tracks login attempts in the database
- Prevents brute-force attacks on user accounts
- Prevents credential stuffing via IP-based limits
- Automatic cleanup of expired attempts

### Production Deployment

For production, configure Redis as the rate limiting storage backend:

**1. Install and start Redis**:
```bash
# Using Docker
docker run -d --name secretvault-redis -p 6379:6379 redis:7-alpine

# Or install directly
apt-get install redis-server
```

**2. Update environment variables**:
```bash
RATE_LIMIT_STORAGE_URI=redis://localhost:6379
```

**3. Optional - Configure Redis password**:
```bash
RATE_LIMIT_STORAGE_URI=redis://:password@localhost:6379
```

### Monitoring Rate Limits

Rate limit information is **not included in response headers** by default. To monitor rate limiting:

1. **Check application logs** - Warnings are logged when limits are exceeded
2. **Monitor 429 responses** - Track frequency of rate limit errors
3. **Redis monitoring** (production) - Use `redis-cli` to inspect rate limit keys

```bash
# Example: View all rate limit keys in Redis
redis-cli KEYS "LIMITER*"
```

## Testing Authentication

### Register a new user
```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123"
  }'
```

### Login
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123"
  }'
```

### Refresh token
```bash
curl -X POST http://localhost:8000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "YOUR_REFRESH_TOKEN"
  }'
```

### Request password reset
```bash
curl -X POST http://localhost:8000/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com"
  }'
```

### Reset password
```bash
curl -X POST http://localhost:8000/api/v1/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "RESET_TOKEN_FROM_EMAIL",
    "new_password": "NewSecurePass123"
  }'
```

### Access protected endpoint
```bash
curl http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```
