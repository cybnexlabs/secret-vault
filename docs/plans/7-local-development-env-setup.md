# SecretVault Local Development Environment Setup

## Overview

Create a complete local development environment that enables developers to go from `git clone` to running app in under 5 minutes.

---

## Backend Implementation

### Files to Create/Modify

| File                                             | Action | Description                                        |
| ------------------------------------------------ | ------ | -------------------------------------------------- |
| `backend/alembic/versions/001_initial_schema.py` | Create | Initial migration with pgcrypto + all tables       |
| `backend/alembic/seed.py`                        | Create | Database seeder (run via `python -m alembic.seed`) |
| `docker/pgadmin/servers.json`                    | Create | Pre-configured DB connection for pgAdmin           |

### Implementation Details

#### 1. Alembic Initial Migration (`backend/alembic/versions/001_initial_schema.py`)

Creates:

- pgcrypto extension
- All tables: users, teams, secrets, team_members, secret_permissions, audit_logs
- Indexes and constraints

```python
def upgrade() -> None:
    op.execute('CREATE EXTENSION IF NOT EXISTS pgcrypto')
    # Create all tables matching SQLAlchemy models...
```

#### 2. Seed Script (`backend/alembic/seed.py`)

Seeder script in alembic folder - all DB-related tooling in one place.

Creates minimal sample data:

- 1 admin user (admin@secretvault.local / admin123)
- 1 team ("Development Team")
- 5 sample secrets (DATABASE_URL, API_KEY, JWT_SECRET, AWS_ACCESS_KEY_ID, GITHUB_TOKEN)

```bash
# From backend directory
python alembic/seed.py

# Or via Docker
docker compose exec api python alembic/seed.py
```

---

## Frontend Implementation

### Files to Create/Modify

| File                      | Action | Description                                      |
| ------------------------- | ------ | ------------------------------------------------ |
| `frontend/Dockerfile.dev` | Create | Vite dev server with hot-reload (replaces nginx) |

### Implementation Details

#### 1. Frontend Development Dockerfile

```dockerfile
# frontend/Dockerfile.dev
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

---

## Shared / Infrastructure

### Files to Create/Modify

| File                        | Action | Description                                            |
| --------------------------- | ------ | ------------------------------------------------------ |
| `docker-compose.yml`        | Modify | Add pgAdmin, frontend dev mode                         |
| `scripts/setup-dev.sh`      | Create | One-command setup (generates keys, creates .env files) |
| `Makefile`                  | Create | All development commands                               |
| `.gitignore`                | Modify | Add .env.local, .keys.local entries                    |
| `.vscode/launch.json`       | Create | Debug configurations for backend + frontend            |
| `.vscode/settings.json`     | Create | Editor settings (formatters, linters)                  |
| `.vscode/extensions.json`   | Create | Recommended extensions                                 |
| `docs/LOCAL_DEVELOPMENT.md` | Create | Complete setup guide with troubleshooting              |

### Implementation Details

#### 1. Setup Script (`scripts/setup-dev.sh`)

1. Check Docker/Docker Compose prerequisites
2. Generate encryption keys using `openssl rand -hex 32`
3. Create `backend/.env.local` with generated keys + placeholder OAuth
4. Create `frontend/.env.local` with API URL
5. Save keys to `.keys.local` (chmod 600)
6. Print next steps

#### 2. Makefile Commands

```makefile
make setup      # Run setup-dev.sh
make up         # docker compose up -d
make down       # docker compose down
make logs       # docker compose logs -f
make migrate    # docker compose exec api alembic upgrade head
make seed       # docker compose exec api python alembic/seed.py
make reset-db   # docker compose down -v && up && migrate
make test       # Run backend + frontend tests
make lint       # Run ruff + eslint
make clean      # Remove volumes and generated files
```

#### 3. Docker Compose Changes

**Current state:** Frontend serves production build via nginx on port 3000

**Changes:**

- Frontend: Use `Dockerfile.dev`, port 5173 (Vite), volume mount for hot-reload
- Add pgAdmin service on port 5050
- Add DEBUG=true to API environment
- DB init via `alembic upgrade head` (no SQL scripts needed)

```yaml
services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    ports:
      - "5173:5173"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    command: npm run dev -- --host 0.0.0.0

  pgadmin:
    image: dpage/pgadmin4:latest
    ports:
      - "5050:80"
    environment:
      - PGADMIN_DEFAULT_EMAIL=admin@secretvault.local
      - PGADMIN_DEFAULT_PASSWORD=admin
    volumes:
      - ./docker/pgadmin/servers.json:/pgadmin4/servers.json
```

#### 4. VS Code Debug Configurations

- **Python: FastAPI Backend** - Debug API server with uvicorn
- **Python: Pytest** - Debug tests
- **Chrome: Frontend** - Debug React app
- **Full Stack** - Compound config for both backend and frontend

#### 5. .gitignore Additions

```
.env.local
.keys.local
backend/.env.local
frontend/.env.local
```

---

## Verification Plan

After implementation, test the full flow:

1. **Fresh clone test:**

   ```bash
   git clone <repo>
   cd secret-vault
   make setup
   make up
   make migrate  # Run alembic migrations
   make seed     # Populate sample data
   ```

2. **Verify services:**
   - Frontend: http://localhost:5173 (should load React app)
   - Backend: http://localhost:8000/docs (should show Swagger UI)
   - pgAdmin: http://localhost:5050 (login with admin@secretvault.local/admin)

3. **Test login:**
   - Email: admin@secretvault.local
   - Password: admin123

4. **Verify hot-reload:**
   - Edit a frontend component → should update instantly
   - Edit a backend file → uvicorn should reload

5. **Test Makefile commands:**
   - `make logs` → shows all service logs
   - `make reset-db` → clears and reinitializes database
   - `make test` → runs test suites

---

## Critical Files Reference

- [docker-compose.yml](docker-compose.yml) - Main orchestration
- [backend/alembic/env.py](backend/alembic/env.py) - Alembic config with models
- [backend/alembic/versions/](backend/alembic/versions/) - Migration scripts
- [backend/app/core/encryption.py](backend/app/core/encryption.py) - VaultCrypto for seed
- [backend/app/core/security.py](backend/app/core/security.py) - get_password_hash for seed
- [backend/app/models/](backend/app/models/) - SQLAlchemy models for schema reference
