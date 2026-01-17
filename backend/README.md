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
- `GITHUB_CLIENT_ID` - GitHub OAuth app client ID
- `GITHUB_CLIENT_SECRET` - GitHub OAuth app client secret
- `MASTER_KEY` - 32-byte hex-encoded encryption key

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
- `POST /api/v1/auth/github` - GitHub OAuth login
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Current user info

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
│   ├── core/             # Security & encryption
│   ├── db/               # Database setup
│   ├── models/           # SQLAlchemy models
│   ├── schemas/          # Pydantic schemas
│   ├── config.py         # Settings
│   └── main.py           # FastAPI app
├── alembic/              # Database migrations
├── tests/                # Test suite
├── Dockerfile
└── requirements.txt
```
