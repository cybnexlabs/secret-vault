# SecretVault

Developer-first secrets management for startups (0-50 engineers).

---

## About

SecretVault solves a critical problem: most startups manage API keys, database passwords, and credentials insecurely across scattered `.env` files, GitHub Actions secrets, and email.

**Why SecretVault?**

- Centralized secret vault with AES-256 encryption
- Full audit trail for compliance
- Automated secret rotation
- GitHub Actions integration
- Mobile emergency access

## Architecture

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
    │   - Teams & Perms     │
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

## Quick Start

### Development Setup

```bash
# Clone the repository
git clone https://github.com/cybnexlabs/secret-vault.git
cd secret-vault

# Start all services with Docker Compose
docker-compose up

# Services will be available at:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:8000
# - PostgreSQL: localhost:5432
```

### Manual Setup

#### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Python SDK (Coming Soon)

```python
from secret_vault import SecretVault

vault = SecretVault(token="your-api-token")
api_key = vault.get("DATABASE_URL")
db_password = vault.get("POSTGRES_PASSWORD")

# Rotation
vault.rotate("API_KEY", rotation_days=90)
```

### GitHub Actions (Coming Soon)

```yaml
# .github/workflows/deploy.yml
name: Deploy with SecretVault

on: [push]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - uses: secretvault-io/github-action@v1
        with:
          api-token: ${{ secrets.SECRETVAULT_API_TOKEN }}
          secrets: |
            DATABASE_URL
            API_KEY
            JWT_SECRET

      - name: Deploy
        run: npm run deploy
        env:
          DATABASE_URL: ${{ env.DATABASE_URL }}
          API_KEY: ${{ env.API_KEY }}
```

## Privacy & GDPR Compliance

SecretVault implements **privacy-first audit logging** in compliance with GDPR:

### What We Store
- ✅ **User IDs** - Required for security auditing (legitimate interest)
- ✅ **Masked IP addresses** - `192.168.1.xxx` format for geolocation analysis
- ❌ **User agents** - NOT stored to minimize fingerprinting data

### Automatic PII Anonymization
- IP addresses and user agents are **automatically anonymized after 90 days**
- Audit logs themselves are retained for **1 year** for compliance
- Runs automatically via scheduled task (daily at 2 AM UTC)

### Retention Policy
```
┌─────────────────┬────────────┬──────────────┐
│ Data Type       │ Retention  │ GDPR Basis   │
├─────────────────┼────────────┼──────────────┤
│ Audit metadata  │ 1 year     │ Compliance   │
│ IP addresses    │ 90 days    │ Security     │
│ User agents     │ Not stored │ Privacy      │
└─────────────────┴────────────┴──────────────┘
```

### Scheduled Task
The anonymization task runs automatically via supercronic in the Docker container:
```bash
# Runs daily at 2 AM UTC (see backend/crontab)
0 2 * * * cd /app && python -m app.tasks.anonymize_audit_logs
```

For manual testing, you can run it directly:
```bash
cd backend
python -m app.tasks.anonymize_audit_logs
```

## Documentation

| Document                                       | Description                                |
| ---------------------------------------------- | ------------------------------------------ |
| [Executive Summary](docs/EXECUTIVE_SUMMARY.md) | Business overview and market analysis      |
| [Tech Stack](docs/TECH_STACK.md)               | Architecture, database schema, encryption  |
| [Supported Secrets](docs/SUPPORTED_SECRETS.md) | Secret types, categories, encryption value |
| [Contributing](docs/CONTRIBUTING.md)           | Development workflow and guidelines        |

## Tech Stack

- **Backend**: FastAPI (Python 3.12) + SQLAlchemy + Pydantic
- **Database**: PostgreSQL 15 with pgcrypto
- **Encryption**: AES-256-CTR with HMAC-SHA256
- **Frontend**: React 19 + TypeScript + Vite + TailwindCSS v4 + shadcn/ui
- **State Management**: Zustand (client), React Query (server)
- **Validation**: Zod (frontend) + Pydantic (backend)
- **Mobile**: React Native (Expo) - Coming Soon
- **Infrastructure**: Docker + Docker Compose (development), AWS (production)

## Pricing

| Plan       | Price   | Secrets     |
| ---------- | ------- | ----------- |
| Free       | $0/mo   | 10 secrets  |
| Team       | $59/mo  | 500 secrets |
| Enterprise | $199/mo | Unlimited   |

## License

See [LICENSE](LICENSE) for details.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.

---

Made with care by [@cybnexlabs](https://github.com/cybnexlabs)
