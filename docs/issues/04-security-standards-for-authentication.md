# Security Standards for Authentication

## Issue Type
**Security / Enhancement**

## Priority
**High**

## Description
Establish and implement comprehensive security standards for authentication in SecretVault to ensure the platform meets industry best practices and compliance requirements.

## Problem Statement
As a secrets management platform, SecretVault must maintain the highest security standards for authentication. This includes protecting user accounts, preventing unauthorized access, and ensuring compliance with security frameworks (SOC 2, ISO 27001, GDPR).

Current authentication may need hardening with:
- Multi-factor authentication (MFA)
- Advanced password policies
- Session management improvements
- Rate limiting and brute force protection
- Audit logging enhancements
- Security headers and CSRF protection

## Proposed Security Standards

### 1. Password Security

#### Password Requirements
- **Minimum length**: 12 characters (configurable, recommend 16+)
- **Complexity**: Must include uppercase, lowercase, numbers, and special characters
- **Password strength meter**: Implement zxcvbn or similar
- **Common password blocking**: Block passwords from Have I Been Pwned database
- **Password history**: Prevent reuse of last 5 passwords

#### Password Storage
- **Hashing**: Use Argon2id (current standard, better than bcrypt)
- **Work factor**: Configured for ~500ms verification time
- **Salt**: Unique random salt per password (handled by Argon2id)
- **Pepper**: Application-level secret added to all passwords

```python
# Example configuration
from argon2 import PasswordHasher

hasher = PasswordHasher(
    time_cost=3,        # Number of iterations
    memory_cost=65536,  # 64 MB
    parallelism=4,      # Number of parallel threads
    hash_len=32,        # Hash output length
    salt_len=16         # Salt length
)
```

### 2. Multi-Factor Authentication (MFA)

#### Supported Methods
- **TOTP (Time-based OTP)**: Google Authenticator, Authy, etc.
- **SMS (optional)**: For users who cannot use TOTP
- **Backup codes**: 10 one-time use recovery codes
- **WebAuthn/FIDO2 (future)**: Hardware security keys

#### MFA Requirements
- Enforce MFA for all users with admin privileges
- Offer optional MFA for all users
- Allow MFA to be reset only with admin approval or backup codes
- Require MFA re-verification for sensitive operations

### 3. Session Management

#### Session Security
- **Session token**: Cryptographically secure random tokens (32+ bytes)
- **Token storage**: HTTP-only, Secure, SameSite=Strict cookies
- **Session lifetime**: 
  - Default: 7 days
  - Remember me: 30 days
  - Admin sessions: 1 day
- **Concurrent sessions**: Limit to 5 active sessions per user
- **Session binding**: Bind to IP address and User-Agent (with geo-IP tracking)

#### Token Management
- **Access tokens**: Short-lived (15 minutes) JWT tokens
- **Refresh tokens**: Longer-lived (7 days), stored in database with rotation
- **Token rotation**: Rotate refresh tokens on each use
- **Token revocation**: Immediate revocation on logout or security event

### 4. Rate Limiting & Brute Force Protection

#### Login Attempts
- **Rate limit**: 5 failed attempts per IP per 15 minutes
- **Account lockout**: Lock account after 10 failed attempts (requires email verification to unlock)
- **Progressive delays**: 1s, 2s, 4s, 8s, 16s after each failed attempt
- **CAPTCHA**: Show CAPTCHA after 3 failed attempts

#### API Rate Limiting
- **Per user**: 1000 requests per hour
- **Per IP**: 5000 requests per hour
- **Authentication endpoints**: 10 requests per minute
- **Headers**: Return `X-RateLimit-*` headers

### 5. Additional Security Headers

```python
# Security headers to implement
SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-XSS-Protection": "1; mode=block",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Content-Security-Policy": "default-src 'self'; ...",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "geolocation=(), microphone=(), camera=()"
}
```

### 6. CSRF Protection
- Use CSRF tokens for all state-changing operations
- Double-submit cookie pattern for API requests
- Verify Origin and Referer headers
- SameSite cookie attribute

### 7. OAuth 2.0 / SSO (Optional)
- Support OAuth 2.0 providers: Google, GitHub, Microsoft
- OIDC (OpenID Connect) compliance
- PKCE flow for single-page applications
- Automatic account linking

## Implementation Tasks

### Backend Changes

#### Database Schema
- [ ] Add `password_history` table
- [ ] Add `mfa_settings` table
- [ ] Add `login_attempts` table (if not exists)
- [ ] Add `device_fingerprints` table
- [ ] Update `users` table with MFA fields
- [ ] Create indexes for performance

#### Password Security
- [ ] Migrate to Argon2id hashing (if using bcrypt)
- [ ] Implement password strength validation
- [ ] Integrate Have I Been Pwned API for password checking
- [ ] Implement password history tracking
- [ ] Add password expiration policy (90 days, configurable)
- [ ] Force password change on first login

#### MFA Implementation
- [ ] TOTP setup/verification endpoints
- [ ] Backup codes generation and validation
- [ ] MFA enforcement for admins
- [ ] MFA recovery flow
- [ ] SMS provider integration (Twilio/AWS SNS)

#### Session Management
- [ ] Implement session token rotation
- [ ] Add session fingerprinting (IP, User-Agent, geo-location)
- [ ] Session management endpoints (list, revoke)
- [ ] Suspicious activity detection
- [ ] Concurrent session limiting

#### Rate Limiting
- [ ] Implement Redis-based rate limiter
- [ ] Add rate limit middleware
- [ ] Configure per-endpoint limits
- [ ] Add CAPTCHA integration (hCaptcha or reCAPTCHA)
- [ ] Implement progressive delay on failed logins

#### Security Headers & CSRF
- [ ] Add security headers middleware
- [ ] Implement CSRF token generation/validation
- [ ] Update API to support CSRF tokens
- [ ] Configure CORS properly

#### Audit Logging
- [ ] Log all authentication events
- [ ] Log MFA setup/changes
- [ ] Log session creation/revocation
- [ ] Log failed login attempts
- [ ] Log password changes
- [ ] Add IP address and geolocation to logs

### Frontend Changes
- [ ] Password strength indicator
- [ ] MFA setup wizard
- [ ] MFA input during login
- [ ] Session management UI (list active sessions)
- [ ] Security settings page
- [ ] Password change flow
- [ ] CAPTCHA integration in login form
- [ ] Show last login time/location

### Configuration
```python
# .env
# Password Policy
MIN_PASSWORD_LENGTH=12
PASSWORD_EXPIRY_DAYS=90
PASSWORD_HISTORY_COUNT=5

# MFA
MFA_ISSUER_NAME=SecretVault
MFA_ENFORCE_FOR_ADMINS=true

# Session
SESSION_LIFETIME_DAYS=7
MAX_CONCURRENT_SESSIONS=5

# Rate Limiting
RATE_LIMIT_LOGIN_ATTEMPTS=5
RATE_LIMIT_LOGIN_WINDOW_MINUTES=15
RATE_LIMIT_API_PER_HOUR=1000

# External Services
HIBP_API_KEY=<YOUR_HIBP_API_KEY_HERE>  # Have I Been Pwned
RECAPTCHA_SITE_KEY=<YOUR_RECAPTCHA_SITE_KEY_HERE>
RECAPTCHA_SECRET_KEY=<YOUR_RECAPTCHA_SECRET_KEY_HERE>
```

### Testing
- [ ] Unit tests for password validation
- [ ] Unit tests for MFA logic
- [ ] Integration tests for authentication flows
- [ ] Test rate limiting behavior
- [ ] Test session management
- [ ] Test security headers
- [ ] Test CSRF protection
- [ ] Penetration testing (manual or automated)
- [ ] Load testing for rate limiter

## Security Checklist

- [ ] Passwords are hashed with Argon2id
- [ ] Passwords meet minimum complexity requirements
- [ ] Common/leaked passwords are blocked
- [ ] MFA is available and enforced for admins
- [ ] Sessions are securely managed with rotation
- [ ] Rate limiting prevents brute force attacks
- [ ] Security headers are properly configured
- [ ] CSRF protection is implemented
- [ ] All auth events are logged
- [ ] API endpoints require authentication
- [ ] Sensitive operations require re-authentication
- [ ] Account lockout mechanism works
- [ ] Password reset flow is secure
- [ ] Email verification is required for new accounts

## Compliance Considerations

### GDPR
- Right to access (export authentication logs)
- Right to erasure (user deletion with soft delete)
- Data minimization (only collect necessary auth data)
- Consent for optional features (remember me, analytics)

### SOC 2 Type II
- Access controls and authentication
- Audit logging and monitoring
- Encryption in transit and at rest
- Incident response procedures

### ISO 27001
- Information security management
- Access control policies
- Cryptographic controls
- Security monitoring

## Migration Strategy

### Phase 1: Non-Breaking Changes
1. Add new columns/tables
2. Implement security headers
3. Add audit logging
4. Deploy rate limiting

### Phase 2: Password Policy
1. Update password validation (new passwords only)
2. Implement password strength meter
3. Add HIBP integration
4. Force password change for weak passwords (optional)

### Phase 3: MFA Rollout
1. Deploy MFA infrastructure
2. Allow users to enable MFA voluntarily
3. Enforce MFA for admin users (with grace period)
4. Encourage all users to enable MFA

### Phase 4: Session Improvements
1. Deploy new session management
2. Migrate existing sessions (or force re-login)
3. Enable session monitoring

## Monitoring & Alerts

Set up alerts for:
- Unusual number of failed login attempts
- Account lockouts
- MFA bypass attempts
- Multiple sessions from different locations
- API rate limit violations
- Password reset requests spike

## Acceptance Criteria
- All password security standards implemented
- MFA available for all users, enforced for admins
- Session management improved with rotation and binding
- Rate limiting prevents brute force attacks
- Security headers protect against common attacks
- CSRF protection prevents token reuse
- All authentication events are audited
- Compliance requirements are met
- Documentation is complete
- All tests pass
- Security audit/penetration test passes

## Related Issues
- #2 User Soft Delete (account security)
- Future: WebAuthn/FIDO2 support
- Future: Risk-based authentication
- Future: Biometric authentication (mobile)
- Future: SSO/SAML integration

## Documentation Needs
- Security whitepaper
- Authentication flow diagrams
- MFA setup guide
- Session management guide
- API authentication documentation
- Security best practices for developers
- Incident response runbook

## References
- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- NIST Digital Identity Guidelines: https://pages.nist.gov/800-63-3/
- Argon2 Specification: https://github.com/P-H-C/phc-winner-argon2
- TOTP RFC 6238: https://tools.ietf.org/html/rfc6238
- OAuth 2.0 Security Best Practices: https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics
- Have I Been Pwned API: https://haveibeenpwned.com/API/v3
