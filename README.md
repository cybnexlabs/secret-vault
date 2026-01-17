# SecretVault

Developer-first secrets management for startups (0-50 engineers).

<div align="center">
  <a href="https://github.com/cybnexlabs/secret-vault/issues">
    <img src="https://img.shields.io/github/issues/cybnexlabs/secret-vault?color=0088ff&style=for-the-badge&logo=github" alt="Issues"/>
  </a>
  <a href="https://github.com/cybnexlabs/secret-vault/pulls">
    <img src="https://img.shields.io/github/issues-pr/cybnexlabs/secret-vault?color=0088ff&style=for-the-badge&logo=github" alt="Pull requests"/>
  </a>
</div>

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
