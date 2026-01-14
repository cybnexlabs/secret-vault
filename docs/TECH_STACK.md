# Technical Stack

Complete technical documentation for SecretVault.

## Architecture Overview

```
┌─────────────────┐
│   Web Frontend  │  React + TypeScript
│  Mobile App     │  React Native
└────────┬────────┘
         │
    ┌────▼─────────────────────┐
    │   FastAPI Backend        │  Python 3.12
    │   - Auth (OAuth2/JWT)    │  Async/await
    │   - Vault API            │  Pydantic validation
    │   - Rotation Engine      │
    └────┬──────────────────────┘
         │
    ┌────▼──────────────────┐
    │   PostgreSQL 15       │  Encryption (pgcrypto)
    │   - Secrets (AES-256) │  Audit logs
    │   - Teams & Perms     │  Audit trail
    └────┬──────────────────┘
         │
    ┌────▼──────────────────┐
    │   AWS Services        │
    │   - RDS (DB)          │
    │   - KMS (key mgmt)    │
    │   - EC2 (compute)     │
    │   - S3 (backups)      │
    └───────────────────────┘
```

## Backend Tech Stack

**Framework**: FastAPI

- Async-first (fast performance)
- Built-in validation (Pydantic)
- OpenAPI documentation (auto-generated)
- Modern, active community (2026 standard)

**Dependencies**

```
fastapi==0.104.0
uvicorn==0.24.0
sqlalchemy==2.0.0
psycopg2-binary==2.9.0
pydantic==2.5.0
python-jose==3.3.0  # JWT
cryptography==41.0.0  # AES-256
httpx==0.25.0  # Async HTTP client
stripe==5.0.0  # Payments
python-multipart==0.0.6
```

## Database Schema

**Core Tables**

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    github_id INTEGER UNIQUE,
    github_username VARCHAR(255),
    password_hash VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Teams table
CREATE TABLE teams (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    owner_id INTEGER NOT NULL REFERENCES users(id),
    billing_customer_id VARCHAR(255),  -- Stripe customer ID
    plan VARCHAR(50) DEFAULT 'free',  -- free, pro, team, enterprise
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Secrets table (encrypted)
CREATE TABLE secrets (
    id SERIAL PRIMARY KEY,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    encrypted_value BYTEA NOT NULL,  -- AES-256 encrypted
    encryption_version INTEGER DEFAULT 1,
    key_type VARCHAR(50),  -- api_key, password, token, etc.
    expires_at TIMESTAMP,
    rotation_schedule VARCHAR(50),  -- 30d, 90d, custom
    last_rotated_at TIMESTAMP,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(team_id, name)
);

-- Audit logs table
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,  -- create, read, update, delete, rotate
    resource_type VARCHAR(50),  -- secret, team, user
    resource_id INTEGER,
    user_id INTEGER REFERENCES users(id),
    ip_address VARCHAR(50),
    user_agent TEXT,
    status VARCHAR(50),  -- success, failed
    details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX ON (team_id, created_at)
);

-- Team members
CREATE TABLE team_members (
    id SERIAL PRIMARY KEY,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    role VARCHAR(50) DEFAULT 'developer',  -- admin, developer, viewer
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(team_id, user_id)
);

-- Secret access permissions
CREATE TABLE secret_permissions (
    id SERIAL PRIMARY KEY,
    secret_id INTEGER NOT NULL REFERENCES secrets(id) ON DELETE CASCADE,
    team_member_id INTEGER NOT NULL REFERENCES team_members(id),
    can_read BOOLEAN DEFAULT TRUE,
    can_write BOOLEAN DEFAULT FALSE,
    can_rotate BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Encryption Strategy

**At-Rest Encryption**

- **Algorithm**: AES-256-CTR
- **Key derivation**: PBKDF2 (1M iterations)
- **Initialization Vector (IV)**: Random 16 bytes per secret
- **Authentication**: HMAC-SHA256 (AEAD mode)
- **Key storage**: AWS KMS (production) or local (development)

**Example Python Implementation**

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
import os
import hmac
import hashlib

class VaultCrypto:
    def encrypt_secret(self, plaintext: str, master_key: bytes) -> bytes:
        iv = os.urandom(16)
        cipher = Cipher(
            algorithms.AES(master_key),
            modes.CTR(iv),
            backend=default_backend()
        )
        encryptor = cipher.encryptor()
        ciphertext = encryptor.update(plaintext.encode()) + encryptor.finalize()

        # HMAC for authentication
        h = hmac.new(master_key, iv + ciphertext, hashlib.sha256)
        return iv + h.digest() + ciphertext

    def decrypt_secret(self, encrypted_blob: bytes, master_key: bytes) -> str:
        iv = encrypted_blob[:16]
        signature = encrypted_blob[16:48]
        ciphertext = encrypted_blob[48:]

        # Verify HMAC
        h = hmac.new(master_key, iv + ciphertext, hashlib.sha256)
        if not hmac.compare_digest(h.digest(), signature):
            raise ValueError("Invalid secret signature")

        cipher = Cipher(
            algorithms.AES(master_key),
            modes.CTR(iv),
            backend=default_backend()
        )
        decryptor = cipher.decryptor()
        plaintext = decryptor.update(ciphertext) + decryptor.finalize()
        return plaintext.decode()
```

## API Endpoints

For detailed API documentation, see [API.md](API.md).

**Authentication**

```
POST   /api/v1/auth/github          # GitHub OAuth login
POST   /api/v1/auth/logout          # Logout
GET    /api/v1/auth/me              # Current user
```

**Secrets Management**

```
GET    /api/v1/secrets              # List secrets (paginated)
POST   /api/v1/secrets              # Create secret
GET    /api/v1/secrets/{id}         # Retrieve secret (decrypt)
PUT    /api/v1/secrets/{id}         # Update secret
DELETE /api/v1/secrets/{id}         # Delete secret
POST   /api/v1/secrets/{id}/rotate  # Rotate secret
```

**Team Management**

```
GET    /api/v1/teams                # List teams
POST   /api/v1/teams                # Create team
GET    /api/v1/teams/{id}           # Team details
POST   /api/v1/teams/{id}/members   # Invite member
DELETE /api/v1/teams/{id}/members/{user_id}  # Remove member
```

**Audit & Logging**

```
GET    /api/v1/audit-logs           # List audit logs (admin only)
GET    /api/v1/audit-logs/{secret_id}  # Logs for specific secret
```

**SDKs (Python Example)**

```python
from secret_vault import SecretVault

vault = SecretVault(token="your-api-token")
api_key = vault.get("DATABASE_URL")
db_password = vault.get("POSTGRES_PASSWORD")

# Rotation
vault.rotate("API_KEY", rotation_days=90)
```

## Frontend Tech Stack

**Web Dashboard** (React + TypeScript)

- Vite (build tool)
- TailwindCSS (styling)
- React Query (data fetching)
- Zustand (state management)
- Zod (form validation)

**Key Pages**

- Login (GitHub OAuth)
- Dashboard (secret list)
- Create/Edit Secret UI
- Team Management
- Audit Logs
- Settings (billing, API tokens)

**Mobile App** (React Native)

- Expo (faster development)
- Async storage (local cache)
- Biometric auth (Touch ID/Face ID)
- Push notifications

## Resources & References

### Secret Types

- [Supported Secrets](SUPPORTED_SECRETS.md) - Comprehensive guide to secret types, categories, and encryption value

### Development

- [FastAPI](https://fastapi.tiangolo.com) - Backend framework
- [SQLAlchemy](https://sqlalchemy.org) - ORM
- [Cryptography](https://cryptography.io) - Encryption library
- [HashiCorp Vault](https://vaultproject.io) - Reference architecture
- [Infisical](https://infisical.com) - Competitive analysis

### Deployment

- [AWS](https://aws.amazon.com) - EC2, RDS, KMS
- [Docker](https://docker.com) - Containerization
- [GitHub Actions](https://github.com/features/actions) - CI/CD

### Security

- [OWASP](https://owasp.org) - Security guidelines
- [AWS Security Best Practices](https://aws.amazon.com/security/)
