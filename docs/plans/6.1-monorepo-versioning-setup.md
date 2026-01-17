# Plan: Monorepo Versioning Setup

## Approach
Backend + Frontend (independent) + Root (shared CHANGELOG)

## Result
- `feat(backend):` → bumps only `secretvault-backend`
- `feat(frontend):` → bumps only `secretvault-frontend`
- `docs:` / `chore:` → CHANGELOG only, no version bump
- Shared `CHANGELOG.md` in root shows ALL changes
- GitHub Releases: separate tags `secretvault-backend-v0.2.0`, `secretvault-frontend-v0.0.9`

## Files to Modify

### 1. `release-please-config.json`
```json
{
  "$schema": "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json",
  "separate-pull-requests": false,
  "changelog-sections": [
    { "type": "feat", "section": "Features" },
    { "type": "fix", "section": "Bug Fixes" },
    { "type": "perf", "section": "Performance" },
    { "type": "refactor", "section": "Refactoring" },
    { "type": "docs", "section": "Documentation" },
    { "type": "chore", "section": "Miscellaneous", "hidden": true },
    { "type": "test", "section": "Tests", "hidden": true },
    { "type": "build", "section": "Build", "hidden": true }
  ],
  "packages": {
    "backend": {
      "release-type": "python",
      "package-name": "secretvault-backend",
      "changelog-path": "../CHANGELOG.md"
    },
    "frontend": {
      "release-type": "node",
      "package-name": "secretvault-frontend",
      "changelog-path": "../CHANGELOG.md"
    }
  }
}
```

### 2. `.release-please-manifest.json`
```json
{
  "backend": "0.0.8",
  "frontend": "0.0.8"
}
```

### 3. Version Sync
- `backend/pyproject.toml` — already `0.0.8` ✓
- `frontend/package.json` — already `0.0.8` ✓

## Usage

```bash
# Backend changes
git commit -m "feat(backend): add new API endpoint"

# Frontend changes
git commit -m "fix(frontend): resolve login bug"

# Root/docs changes (no version bump)
git commit -m "docs: update README"
```

## Verification
1. After merge to `main` — check Release Please created a PR
2. PR should contain:
   - Updated `CHANGELOG.md` with changes from both packages
   - Version bump only in packages that had changes
3. After merging Release PR — check GitHub Releases for separate tags
