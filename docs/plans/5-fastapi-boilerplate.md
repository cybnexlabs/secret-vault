# FastAPI Backend Boilerplate Implementation Plan

## Overview

Create a production-ready FastAPI backend boilerplate for SecretVault based on the specifications in `docs/TECH_STACK.md`. This is a greenfield implementation - no existing Python code.

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI app entry point
│   ├── config.py               # Settings and configuration
│   ├── dependencies.py         # Shared dependencies (DB session, auth)
│   │
│   ├── api/
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── router.py       # Main v1 router aggregator
│   │   │   ├── auth.py         # /api/v1/auth/* routes
│   │   │   ├── secrets.py      # /api/v1/secrets/* routes
│   │   │   ├── teams.py        # /api/v1/teams/* routes
│   │   │   └── audit_logs.py   # /api/v1/audit-logs/* routes
│   │   └── deps.py             # API-specific dependencies
│   │
│   ├── core/
│   │   ├── __init__.py
│   │   ├── security.py         # JWT, OAuth2, password hashing
│   │   └── encryption.py       # AES-256-CTR encryption (VaultCrypto)
│   │
│   ├── db/
│   │   ├── __init__.py
│   │   ├── base.py             # SQLAlchemy Base class
│   │   ├── session.py          # Database session factory
│   │   └── init_db.py          # Database initialization
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py             # User model
│   │   ├── team.py             # Team model
│   │   ├── team_member.py      # TeamMember model
│   │   ├── secret.py           # Secret model
│   │   ├── secret_permission.py # SecretPermission model
│   │   └── audit_log.py        # AuditLog model
│   │
│   └── schemas/
│       ├── __init__.py
│       ├── user.py             # User Pydantic schemas
│       ├── team.py             # Team schemas
│       ├── secret.py           # Secret schemas
│       ├── audit_log.py        # AuditLog schemas
│       └── auth.py             # Auth schemas (Token, OAuth)
│
├── alembic/                    # Database migrations
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
│
├── tests/
│   ├── __init__.py
│   ├── conftest.py
│   └── api/
│       └── v1/
│
├── alembic.ini
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## Implementation Steps

### Step 1: Create Project Structure and Requirements

**Files to create:**
- `backend/requirements.txt` - Pinned dependencies per TECH_STACK.md
- `backend/.env.example` - Environment variable template
- `backend/app/__init__.py` - Package init

**requirements.txt contents:**
```
fastapi==0.104.0
uvicorn[standard]==0.24.0
sqlalchemy==2.0.0
psycopg2-binary==2.9.0
pydantic==2.5.0
pydantic-settings==2.1.0
python-jose[cryptography]==3.3.0
cryptography==41.0.0
httpx==0.25.0
stripe==5.0.0
python-multipart==0.0.6
alembic==1.12.0
```

### Step 2: Configuration Module

**File:** `backend/app/config.py`

- Use Pydantic Settings for type-safe configuration
- Environment variables for secrets (DATABASE_URL, SECRET_KEY, etc.)
- Separate configs for dev/staging/production

### Step 3: Database Setup

**Files:**
- `backend/app/db/base.py` - SQLAlchemy declarative base
- `backend/app/db/session.py` - Async session factory with connection pooling

### Step 4: SQLAlchemy Models

Create models matching the schema in TECH_STACK.md:

| Model | Table | Key Fields |
|-------|-------|------------|
| User | users | id, email, github_id, github_username, password_hash, is_active |
| Team | teams | id, name, owner_id, billing_customer_id, plan |
| Secret | secrets | id, team_id, name, encrypted_value, encryption_version, key_type, expires_at, rotation_schedule |
| AuditLog | audit_logs | id, team_id, action, resource_type, resource_id, user_id, ip_address, details |
| TeamMember | team_members | id, team_id, user_id, role |
| SecretPermission | secret_permissions | id, secret_id, team_member_id, can_read, can_write, can_rotate |

### Step 5: Pydantic Schemas

Create request/response schemas for each model:
- Base schemas (shared fields)
- Create schemas (input validation)
- Update schemas (partial updates)
- Response schemas (API output)
- Pagination schemas

### Step 6: Core Security Module

**File:** `backend/app/core/security.py`

- JWT token creation/validation using python-jose
- OAuth2 password bearer scheme
- Password hashing with bcrypt
- GitHub OAuth flow helpers

### Step 7: Encryption Module

**File:** `backend/app/core/encryption.py`

Implement VaultCrypto class from TECH_STACK.md:
- `encrypt_secret(plaintext, master_key)` - AES-256-CTR encryption
- `decrypt_secret(encrypted_blob, master_key)` - Decryption with HMAC verification
- Random IV generation (16 bytes)
- HMAC-SHA256 authentication

### Step 8: API Dependencies

**File:** `backend/app/api/deps.py`

- `get_db()` - Database session dependency
- `get_current_user()` - JWT authentication dependency
- `get_current_active_user()` - Active user check

### Step 9: API Routes

**Auth routes** (`/api/v1/auth/*`):
- POST `/github` - GitHub OAuth callback
- POST `/logout` - Logout (token invalidation)
- GET `/me` - Current user info

**Secrets routes** (`/api/v1/secrets/*`):
- GET `/` - List secrets (paginated)
- POST `/` - Create secret
- GET `/{id}` - Get secret (decrypt)
- PUT `/{id}` - Update secret
- DELETE `/{id}` - Delete secret
- POST `/{id}/rotate` - Rotate secret

**Teams routes** (`/api/v1/teams/*`):
- GET `/` - List teams
- POST `/` - Create team
- GET `/{id}` - Team details
- POST `/{id}/members` - Invite member
- DELETE `/{id}/members/{user_id}` - Remove member

**Audit logs routes** (`/api/v1/audit-logs/*`):
- GET `/` - List audit logs (admin)
- GET `/{secret_id}` - Logs for secret

### Step 10: Main Application Entry Point

**File:** `backend/app/main.py`

- FastAPI app initialization
- CORS middleware configuration
- Router inclusion
- OpenAPI metadata (title, description, version)
- Startup/shutdown event handlers

### Step 11: Database Migrations Setup

**Files:**
- `backend/alembic.ini`
- `backend/alembic/env.py`
- Initial migration with all tables

### Step 12: Docker Configuration

**Files:**
- `backend/Dockerfile` - Multi-stage build for production
- `backend/docker-compose.yml` - Local development with PostgreSQL

### Step 13: Documentation

- `backend/README.md` - Setup and usage instructions

## Critical Files to Create

1. `backend/requirements.txt`
2. `backend/app/config.py`
3. `backend/app/main.py`
4. `backend/app/db/session.py`
5. `backend/app/models/*.py` (6 model files)
6. `backend/app/schemas/*.py` (5 schema files)
7. `backend/app/core/security.py`
8. `backend/app/core/encryption.py`
9. `backend/app/api/v1/*.py` (5 route files)
10. `backend/Dockerfile`
11. `backend/docker-compose.yml`

## Verification Plan

1. **Structure verification**: Confirm all directories and files created
2. **Dependency installation**: `pip install -r requirements.txt`
3. **Syntax check**: `python -m py_compile app/main.py`
4. **Run server**: `uvicorn app.main:app --reload`
5. **OpenAPI docs**: Access `http://localhost:8000/docs`
6. **Health check**: GET `http://localhost:8000/health`
7. **Docker build**: `docker-compose build`
8. **Docker run**: `docker-compose up`
