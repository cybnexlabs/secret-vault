# Contributing to SecretVault

Thank you for your interest in contributing! Please follow these guidelines for clean, consistent contributions.

## Git Branch Naming

Use prefixes with SV-ID from GitHub Issues (e.g., `SV-123`).

```
main                           # Production branch
develop                        # Development branch
feature/SV-123-add-vault-ui
bugfix/SV-456-fix-auth-leak
hotfix/SV-789-token-expire
release/v1.2.0
```

**Rules:**
- Always include `SV-ID` from related GitHub Issue
- Lowercase letters, hyphens only (`-`)
- Keep under 50 characters
- Imperative mood: `add-login`, not `added-login`

## Commit Messages

Follow [Conventional Commits](CONVENTIONAL_COMMITS.md):

```
feat(SV-123): add user vault dashboard

Implement vault listing with search
Add pagination support

SV-123 closes #123
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ops`, `chore`

**Rules:**
- Include `SV-ID` in scope or description
- Reference issues in footer (`closes #123`)

## Pull Requests

Create PRs from `feature/*` or `bugfix/*` branches **into `develop`**.

```markdown
**SV-123: add user vault dashboard** *(feat)*

**Changes**
- Add vault listing component [SV-123]
- Implement search functionality
- Fix responsive layout issues

**Testing**
- [x] Unit tests pass
- [x] E2E tests pass
- [x] Docker build succeeds

**Closes** #123
```

## Development Workflow

1. Fork -> clone -> create `SV-123-branch`
2. Implement + commit with Conventional Commits + SV-ID
3. Push -> create PR to `develop`
4. Wait for review -> address feedback
5. Merge (squash or rebase) -> delete branch

### Protected Branches

`main` and `develop` require:
- Passing CI checks
- 1 approval
- No force pushes

## Code Style & Tools

- Husky pre-commit hooks
- commitlint for Conventional Commits
- Docker for consistent environments

## GitHub Integrations

- **Issues:** Prefix with `SV-###` (e.g., `SV-123: Vault UI improvements`)
- **Labels:** Auto-generated (`bug`, `enhancement`, `SV-123`)
- **Projects:** Use Kanban board (Backlog -> In Progress -> Review -> Done)
- **Actions:** CI runs commitlint, tests, build on every PR

## Questions?

Open a GitHub Issue prefixed with `SV-ID: [description]` or ask in Discussions.
