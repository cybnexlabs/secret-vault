# Contributing to SecretVault

Thank you for your interest in contributing! Please follow these guidelines.

## Git Branch Naming

```
main                        # Production branch
develop                     # Development branch
feat/123-add-vault-ui       # Feature with issue number
fix/456-auth-leak           # Bug fix
hotfix/789-token-expire     # Hotfix
release/v1.2.0              # Release
```

**Rules:**

- Include issue number when applicable
- Lowercase, hyphens only
- Keep under 50 characters

## Commit Messages

Follow [Conventional Commits](CONVENTIONAL_COMMITS.md):

```
feat: add user vault dashboard (#123)

Implement vault listing with search and pagination.

Closes #123
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ops`, `chore`

## Pull Requests

Create PRs from feature/fix branches **into `develop`**.

```markdown
## Changes

- Add vault listing component
- Implement search functionality

## Testing

- [x] Unit tests pass
- [x] E2E tests pass

Closes #123
```

## Workflow

1. Create branch: `feat/123-description`
2. Commit with Conventional Commits
3. Push and create PR to `develop`
4. Address review feedback
5. Merge and delete branch

## Questions?

Open a GitHub Issue or ask in Discussions.
