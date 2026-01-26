# Backend-Frontend Integration Plan

## Overview
Comprehensive plan for integrating the FastAPI backend with React frontend, including OWASP Top 10 security best practices.

---

## Current State

### Backend (FastAPI)
- **API Base**: `/api/v1` with auth, secrets, teams, audit-logs routers
- **Auth**: JWT (access + refresh tokens), GitHub OAuth, rate limiting
- **Encryption**: AES-256-CTR for secrets with HMAC-SHA256 authentication
- **CORS**: Configured for localhost:3000 and localhost:5173

### Frontend (React 19 + TypeScript)
- **API Client**: Axios with JWT interceptors in `/src/api/client.ts`
- **State**: Zustand (auth, teams, UI) + React Query (server state)
- **Auth**: Token stored in localStorage via Zustand persistence

---

## Phase 1: API Integration Improvements

### 1.1 Endpoint Alignment
Update frontend endpoints to match backend exactly:

| Feature | Frontend Endpoint | Backend Endpoint | Action |
|---------|------------------|------------------|--------|
| Register | Missing | POST /auth/register | Add |
| Refresh Token | Missing | POST /auth/refresh | Add |
| Forgot Password | Missing | POST /auth/forgot-password | Add |
| Reset Password | Missing | POST /auth/reset-password | Add |
| Create Team | Missing | POST /teams | Add |
| Update Team | Missing | PUT /teams/:id | Add |
| Delete Team Member | Partial | DELETE /teams/:id/members/:userId | Fix path |

**Files to modify:**
- [endpoints.ts](frontend/src/api/endpoints.ts)
- [auth-api.ts](frontend/src/features/auth/api/auth-api.ts)
- [teams-api.ts](frontend/src/features/teams/api/teams-api.ts)

### 1.2 Token Refresh Flow
Implement automatic token refresh before expiration:

```typescript
// Add to client.ts
- Intercept 401 responses
- Attempt token refresh using refresh token
- Retry original request with new access token
- If refresh fails, logout user
```

**Files to modify:**
- [client.ts](frontend/src/api/client.ts)
- [auth-store.ts](frontend/src/features/auth/stores/auth-store.ts) - add refreshToken field

### 1.3 Error Handling Standardization
Create unified error handling for API responses:
- Network errors
- Validation errors (422)
- Rate limiting (429)
- Server errors (500)

**Files to create:**
- `frontend/src/api/error-handler.ts`

---

## Phase 2: OWASP Top 10 - Frontend Security

### 2.1 A01:2021 - Broken Access Control
**Current gaps:**
- No role-based UI rendering
- No permission checks before actions

**Improvements:**
- [ ] Add role context from user/team membership
- [ ] Implement `usePermissions()` hook
- [ ] Conditionally render admin-only features (audit logs, team settings)
- [ ] Disable actions user cannot perform

**Files to create/modify:**
- `frontend/src/features/auth/hooks/use-permissions.ts`
- `frontend/src/features/auth/context/permission-context.tsx`

### 2.2 A02:2021 - Cryptographic Failures
**Current gaps:**
- Tokens stored in localStorage (XSS vulnerable)

**Improvements:**
- [ ] Move refresh token to httpOnly cookie (requires backend change)
- [ ] Keep access token in memory only (Zustand without persist for token)
- [ ] Add token expiration tracking

**Files to modify:**
- [auth-store.ts](frontend/src/features/auth/stores/auth-store.ts)
- Backend: Add Set-Cookie for refresh token

### 2.3 A03:2021 - Injection
**Current status:** Good - using React (auto-escapes), Zod validation
**Improvements:**
- [ ] Sanitize user inputs displayed in UI (secret names, team names)
- [ ] Add DOMPurify for any HTML rendering

### 2.4 A05:2021 - Security Misconfiguration
**Improvements:**
- [ ] Remove React Query DevTools in production build
- [ ] Add Content-Security-Policy meta tag
- [ ] Disable source maps in production
- [ ] Add security headers via nginx.conf

**Files to modify:**
- [vite.config.ts](frontend/vite.config.ts)
- [nginx.conf](frontend/nginx.conf)
- [index.html](frontend/index.html)

### 2.5 A07:2021 - Cross-Site Scripting (XSS)
**Current status:** React auto-escapes by default
**Improvements:**
- [ ] Audit for `dangerouslySetInnerHTML` usage (should be none)
- [ ] Add CSP headers to prevent inline scripts
- [ ] Validate all URL inputs before use

### 2.6 A08:2021 - Insecure Deserialization
**Improvements:**
- [ ] Validate all API responses with Zod schemas before use
- [ ] Add response validation middleware to axios client

**Files to modify:**
- [client.ts](frontend/src/api/client.ts)

### 2.7 A09:2021 - Security Logging and Monitoring
**Improvements:**
- [ ] Add frontend error tracking (Sentry integration)
- [ ] Log security-relevant events (login attempts, permission denials)
- [ ] Add session activity monitoring

---

## Phase 3: Backend Security Enhancements

### 3.1 Token Security
- [ ] Implement refresh token rotation (one-time use)
- [ ] Add device/session tracking
- [ ] Implement token binding (tie to client fingerprint)

### 3.2 Rate Limiting Expansion
- [ ] Add rate limiting to all endpoints (not just login)
- [ ] Implement per-user and per-IP limits
- [ ] Add slowloris protection

### 3.3 Input Validation
- [ ] Add request size limits
- [ ] Validate all query parameters
- [ ] Add SQL injection protection audit

### 3.4 Security Headers
Add to FastAPI middleware:
```python
- Strict-Transport-Security
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Referrer-Policy: strict-origin-when-cross-origin
```

### 3.5 Audit Log Improvements
- [ ] Log all authentication events
- [ ] Log permission changes
- [ ] Add IP geolocation
- [ ] Implement log retention policy

---

## Phase 4: Integration Testing

### 4.1 Auth Flow Testing
- [ ] Login → Token storage → API calls → Refresh → Logout
- [ ] GitHub OAuth complete flow
- [ ] Password reset flow
- [ ] Rate limiting behavior

### 4.2 CRUD Operations
- [ ] Secrets: Create, Read, Update, Delete, Rotate
- [ ] Teams: Create, Update, Add/Remove members
- [ ] Audit logs: View with pagination

### 4.3 Error Scenarios
- [ ] Network failures
- [ ] Token expiration
- [ ] Permission denied
- [ ] Rate limit exceeded

---

## Implementation Order

1. **Endpoint alignment** - Ensure all backend endpoints have frontend counterparts
2. **Token refresh flow** - Implement automatic token refresh
3. **Error handling** - Standardize API error handling
4. **Role-based UI** - Add permission-based rendering
5. **Token storage security** - Move to httpOnly cookies
6. **Security headers** - Add CSP and other headers
7. **Response validation** - Add Zod validation for API responses
8. **Integration testing** - Test complete flows

---

## Verification

1. Run frontend: `cd frontend && npm run dev`
2. Run backend: `cd backend && uvicorn app.main:app --reload`
3. Test auth flow: Register → Login → View secrets → Logout
4. Test token refresh: Wait for access token expiration
5. Test error handling: Disconnect backend, verify graceful degradation
6. Security audit: Run OWASP ZAP scan against frontend
