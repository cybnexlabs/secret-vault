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

### Authentication

#### Email/Password Authentication
- `POST /api/v1/auth/register` - Register new user with email/password
- `POST /api/v1/auth/login` - Login with email/password
- `POST /api/v1/auth/refresh` - Refresh access token using refresh token
- `POST /api/v1/auth/forgot-password` - Request password reset email
- `POST /api/v1/auth/reset-password` - Reset password with token
- `POST /api/v1/auth/revoke` - Revoke a specific refresh token
- `POST /api/v1/auth/logout` - Logout (revoke all refresh tokens)

#### OAuth Authentication
- `POST /api/v1/auth/github` - GitHub OAuth login

#### User Info
- `GET /api/v1/auth/me` - Get current authenticated user info

### Secrets
- `GET /api/v1/secrets` - List secrets
- `POST /api/v1/secrets` - Create secret
- `GET /api/v1/secrets/{id}` - Get secret (decrypted)
- `PUT /api/v1/secrets/{id}` - Update secret
- `DELETE /api/v1/secrets/{id}` - Delete secret
- `POST /api/v1/secrets/{id}/rotate` - Rotate secret

### Teams
- `GET /api/v1/teams` - List teams
- `POST /api/v1/teams` - Create team
- `GET /api/v1/teams/{id}` - Team details
- `POST /api/v1/teams/{id}/members` - Add member
- `DELETE /api/v1/teams/{id}/members/{user_id}` - Remove member

### Audit Logs
- `GET /api/v1/audit-logs` - List audit logs (admin)
- `GET /api/v1/audit-logs/{secret_id}` - Logs for secret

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
- Rate limiting: 5 failed login attempts per 15 minutes
- Email enumeration prevention
- Single-use password reset tokens (1 hour expiration)
- All sessions invalidated on password reset
- IP-based login tracking

### Email Integration
- Mock email service for development (logs to console)
- Ready for SMTP integration in production
- Password reset emails with secure tokens
- Welcome emails on registration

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
