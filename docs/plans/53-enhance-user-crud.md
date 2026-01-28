# User CRUD Implementation Plan

## Overview
Implement self-service user CRUD operations: profile viewing/editing, password change, and account deletion (soft delete). No admin functionality.

## Scope
- **In scope:** Self-service profile update, password change, account deletion
- **Out of scope:** Admin user management, email change, user listing

---

## Backend Implementation

### 1. New API Endpoints (`backend/app/api/v1/users.py`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/users/me` | Get current user profile (extended info) |
| PUT | `/api/v1/users/me` | Update profile (github_username, avatar_url) |
| PUT | `/api/v1/users/me/password` | Change password (requires current password) |
| DELETE | `/api/v1/users/me` | Soft delete account (requires password + confirmation) |

### 2. New Schemas (`backend/app/schemas/user.py`)

```python
# Profile update (self-service)
class UserProfileUpdate(BaseModel):
    github_username: str | None = None
    avatar_url: str | None = None

# Password change
class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str  # NIST 3-of-4 validation

# Account deletion
class AccountDeleteRequest(BaseModel):
    password: str
    confirmation: str  # Must equal "DELETE MY ACCOUNT"

# Extended response with counts
class UserDetailResponse(UserResponse):
    avatar_url: str | None = None
    teams_count: int = 0
```

### 3. User Service (`backend/app/services/user_service.py`)

Methods:
- `get_user_detail(user_id)` - Get user with team counts
- `update_profile(user, data)` - Update github_username/avatar_url
- `change_password(user, current_password, new_password)` - Verify current, hash new, revoke tokens
- `delete_account(user, password, confirmation)` - Soft delete (is_active=false), revoke tokens

### 4. Security Considerations

- Password change requires current password verification
- Account deletion requires password + exact string "DELETE MY ACCOUNT"
- After password change or deletion: revoke all refresh tokens
- Rate limiting on password change endpoint (prevent brute force)

### 5. Soft Delete Behavior

- Set `is_active = False`
- Revoke all refresh tokens
- User cannot login anymore
- Data preserved for audit trail integrity
- Block deletion if user owns teams (must transfer ownership first)

---

## Frontend Implementation

### 1. New Files

```
frontend/src/features/users/
  api/users-api.ts           # API client functions
  hooks/use-users.ts         # React Query hooks
  schemas/user-profile.ts    # Zod validation schemas
  components/
    profile-form.tsx         # Profile edit form
    password-change-form.tsx # Password change dialog/form
    delete-account-dialog.tsx # Confirmation dialog
```

### 2. Update API Endpoints (`frontend/src/api/endpoints.ts`)

```typescript
USERS_ME: "/users/me",
USERS_ME_PASSWORD: "/users/me/password",
```

### 3. Update Settings Page (`frontend/src/features/settings/pages/settings-page.tsx`)

- **Profile section:** Replace stub with ProfileForm component
- **Security section:** Add PasswordChangeForm component
- **Danger Zone:** Implement DeleteAccountDialog with proper confirmation flow

### 4. Zod Schemas (`frontend/src/features/users/schemas/user-profile.ts`)

```typescript
// Profile update
ProfileUpdateSchema = z.object({
  github_username: z.string().nullable().optional(),
  avatar_url: z.string().url().nullable().optional(),
});

// Password change (reuse passwordSchema from auth.ts)
PasswordChangeSchema = z.object({
  current_password: z.string().min(1),
  new_password: passwordSchema,
  confirm_password: z.string(),
}).refine(/* passwords match */);

// Delete confirmation
DeleteAccountSchema = z.object({
  password: z.string().min(1),
  confirmation: z.literal("DELETE MY ACCOUNT"),
});
```

---

## Test Coverage

### Backend Tests (`backend/tests/api/v1/test_users.py`)

```python
class TestGetCurrentUser:
    - test_get_current_user_success
    - test_get_current_user_unauthenticated

class TestUpdateProfile:
    - test_update_github_username
    - test_update_avatar_url_valid
    - test_update_avatar_url_invalid_format

class TestChangePassword:
    - test_change_password_success
    - test_change_password_wrong_current
    - test_change_password_weak_new
    - test_change_password_revokes_tokens

class TestDeleteAccount:
    - test_delete_account_success
    - test_delete_account_wrong_password
    - test_delete_account_wrong_confirmation
    - test_delete_account_blocks_if_owns_teams
    - test_deleted_user_cannot_login
```

### Frontend Tests (`frontend/src/features/users/__tests__/`)

- `profile-form.test.tsx` - Form rendering, validation, submission
- `password-change-form.test.tsx` - Password validation, confirmation match
- `delete-account-dialog.test.tsx` - Confirmation flow, error handling

---

## Implementation Order

### Phase 1: Backend Service & Schemas
1. Add new schemas to `backend/app/schemas/user.py`
2. Create `backend/app/services/user_service.py`

### Phase 2: Backend Endpoints
1. Create `backend/app/api/v1/users.py`
2. Register router in `backend/app/api/v1/router.py`

### Phase 3: Backend Tests
1. Create `backend/tests/api/v1/test_users.py`
2. Create `backend/tests/services/test_user_service.py`

### Phase 4: Frontend API & Hooks
1. Add endpoints to `frontend/src/api/endpoints.ts`
2. Create `frontend/src/features/users/api/users-api.ts`
3. Create `frontend/src/features/users/hooks/use-users.ts`

### Phase 5: Frontend Components
1. Create Zod schemas
2. Create ProfileForm, PasswordChangeForm, DeleteAccountDialog
3. Update settings-page.tsx to use new components

### Phase 6: Frontend Tests
1. Add component tests following existing patterns

---

## Critical Files to Modify

**Backend:**
- [user.py](backend/app/schemas/user.py) - Add new schemas
- [router.py](backend/app/api/v1/router.py) - Register users router
- [auth_service.py](backend/app/services/auth_service.py) - Reference for token revocation

**Frontend:**
- [settings-page.tsx](frontend/src/features/settings/pages/settings-page.tsx) - Integrate new components
- [endpoints.ts](frontend/src/api/endpoints.ts) - Add user endpoints
- [auth.ts](frontend/src/features/auth/schemas/auth.ts) - Reuse passwordSchema

**New Files:**
- `backend/app/api/v1/users.py`
- `backend/app/services/user_service.py`
- `backend/tests/api/v1/test_users.py`
- `frontend/src/features/users/` (directory with api, hooks, schemas, components)

---

## Verification Plan

1. **Backend API testing:**
   - Run `pytest backend/tests/api/v1/test_users.py -v`
   - Test endpoints manually with curl/httpie

2. **Frontend testing:**
   - Run `npm test` in frontend directory
   - Manual testing in browser:
     - Update profile and verify changes persist
     - Change password and verify old password no longer works
     - Delete account and verify cannot login

3. **Integration testing:**
   - Full flow: Login -> Update profile -> Change password -> Re-login -> Delete account -> Verify cannot login
