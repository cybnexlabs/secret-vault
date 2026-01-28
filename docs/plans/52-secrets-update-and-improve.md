# Secret Vault Refactoring Plan

## Overview
Refactor secret_logs and secrets CRUD to address: enhanced audit trail, compliance features, performance/scale, separate secret_logs table, complete CRUD, and secret versioning.

---

## Phase 1: Database Schema & Migration

### New Tables

**1. `secret_logs` table** (separate from `audit_logs`)
```sql
- id, secret_id (FK), secret_name (denormalized), team_id, user_id, action
- ip_address, user_agent, geo_country, geo_city
- compliance_tags (JSONB), retention_until
- previous_hash, log_hash (SHA-256 chain)
- version_before, version_after, change_summary (JSONB)
- status, error_message, created_at
- Indexes: secret_id, team_id+created_at, user_id, action, compliance_tags (GIN)
```

**2. `secret_versions` table**
```sql
- id, secret_id (FK), version (unique per secret)
- encrypted_value, value_hash, encryption_version
- created_by, created_at, change_reason
- rolled_back_at, rolled_back_by
```

**3. `audit_retention_policies` table**
```sql
- id, team_id, log_type, retention_days, archive_enabled, archive_storage_path
```

### Files to Create/Modify
- `backend/alembic/versions/002_add_secret_logs_and_versioning.py` - Migration
- `backend/app/models/secret_log.py` - New model
- `backend/app/models/secret_version.py` - New model
- `backend/app/models/secret.py` - Add `current_version` field

---

## Phase 2: Backend Services

### New Services

**1. `SecretAuditService`** (`backend/app/services/secret_audit_service.py`)
- `log_action()` - Create immutable audit log with hash chain
- `verify_hash_chain()` - Verify log integrity
- Extract IP, user_agent from request
- Optional geolocation lookup
- Apply retention policy

**2. `SecretVersionService`** (`backend/app/services/secret_version_service.py`)
- `create_version()` - Create new version on update
- `rollback_to_version()` - Rollback with new version creation
- `get_version_history()` - List versions

### Files to Modify
- `backend/app/api/v1/secrets.py` - Use new services, pass request context

---

## Phase 3: API Endpoints

### New Endpoints (`backend/app/api/v1/secret_logs.py`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/secret-logs` | List logs with filtering (team_id, secret_id, action, dates) |
| GET | `/secret-logs/export` | Export CSV/JSON/SIEM format |
| GET | `/secret-logs/verify-chain` | Verify hash chain integrity |

### New Endpoints (in `secrets.py`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/secrets/{id}/versions` | Get version history |
| POST | `/secrets/{id}/rollback` | Rollback to specific version |

### Update Router
- `backend/app/api/v1/router.py` - Add `/secret-logs` route

### New Schemas (`backend/app/schemas/`)
- `secret_log.py` - SecretLogResponse, SecretVersionResponse, SecretRollback

---

## Phase 4: Frontend - Edit & Rotate

### New Components
- `frontend/src/features/secrets/components/edit-secret-modal.tsx`
  - Pre-populated form with existing data
  - Change reason field
  - Version creation warning

- `frontend/src/features/secrets/components/rotate-secret-modal.tsx`
  - New value input with generate button
  - Confirmation step

### Update Components
- `frontend/src/features/secrets/pages/secret-detail-page.tsx`
  - Enable Edit button → open EditSecretModal
  - Enable Rotate button → open RotateSecretModal

### Update Hooks
- `frontend/src/features/secrets/hooks/use-secrets.ts`
  - Ensure `useUpdateSecret` mutation works correctly

---

## Phase 5: Frontend - Versioning & Logs

### New Components
- `frontend/src/features/secrets/components/version-history.tsx`
  - Table: version, created_at, created_by, reason, rollback button
  - Rollback confirmation dialog

- `frontend/src/features/secrets/components/secret-access-log.tsx`
  - Table: time, user, action, IP, location, version change
  - Export button (CSV)

### Update Pages
- `frontend/src/features/secrets/pages/secret-detail-page.tsx`
  - Add "Version History" tab → VersionHistory component
  - Enable "Access Log" tab → SecretAccessLog component

### New Hooks (`frontend/src/features/secrets/hooks/`)
- `use-secret-versions.ts` - useSecretVersions, useRollbackSecret
- `use-secret-logs.ts` - useSecretLogs

### Update API
- `frontend/src/features/secrets/api/secrets-api.ts`
  - Add: getVersions(), rollback(), getLogs()
- `frontend/src/api/endpoints.ts`
  - Add: SECRET_VERSIONS, SECRET_ROLLBACK, SECRET_LOGS

### New Schemas
- `frontend/src/features/secrets/schemas/secret.ts`
  - Add: SecretVersionSchema, SecretLogSchema

---

## Phase 6: Compliance & Performance

### Export Formats
- CSV: Standard spreadsheet export
- JSON: API integration format
- SIEM (CEF): Splunk/QRadar compatible

### Performance Optimizations
- Composite indexes on (team_id, created_at)
- Table partitioning by month (PostgreSQL)
- Query limit enforcement (max 500 per request)

### Retention & Archival
- Admin UI for retention policy management
- Background job for expired log cleanup
- Optional S3 archival for compliance

---

## Critical Files Summary

**Backend:**
- secrets.py - Main CRUD endpoints
- audit_log.py - Reference for SecretLog model
- encryption.py - Hash generation
- 001_initial_schema.py - Migration pattern

**Frontend:**
- secret-detail-page.tsx - Main UI integration
- secrets-api.ts - API client
- use-secrets.ts - React Query hooks

---

## Verification Plan

### Backend Tests
```bash
# Run all backend tests
cd backend && pytest

# Specific test files to add:
# - tests/services/test_secret_audit_service.py
# - tests/services/test_secret_version_service.py
# - tests/api/v1/test_secret_logs.py
# - tests/api/v1/test_secrets_versioning.py
```

### Frontend Tests
```bash
# Run frontend tests
cd frontend && npm test

# Test files to add:
# - src/features/secrets/components/__tests__/edit-secret-modal.test.tsx
# - src/features/secrets/components/__tests__/rotate-secret-modal.test.tsx
# - src/features/secrets/components/__tests__/version-history.test.tsx
```

### Manual E2E Testing
1. Create a secret → verify audit log created with hash
2. Update secret → verify new version created, audit logged
3. Rotate secret → verify version increment, rotation timestamp
4. View version history → verify all versions listed
5. Rollback to v1 → verify new version created from v1 content
6. Export logs as CSV → verify correct format
7. Verify hash chain → confirm integrity check passes
8. Delete secret → verify audit log preserved with secret_name

---

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Separate `secret_logs` table | Different retention, query patterns, enhanced fields |
| SHA-256 hash chain | Cryptographic proof of log integrity for compliance |
| Store full encrypted values in versions | Enables true rollback, uniform encryption |
| Optional geolocation | Graceful degradation, privacy-conscious (country/city only) |
| Service-layer immutability | Flexibility with clear audit trail |

---

## Conventional Commits

For root changed files: `feat: ...`
For frontend changed files: `feat(frontend): ...`
For backend changed files: `feat(backend): ...`
