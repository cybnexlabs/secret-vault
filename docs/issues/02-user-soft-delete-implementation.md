# User Soft Delete Implementation (30 Days + Hard Delete)

## Issue Type
**Feature / Enhancement**

## Priority
**High**

## Description
Implement a two-stage user deletion process:
1. **Soft Delete**: Mark user as deleted but retain data for 30 days
2. **Hard Delete**: Permanently remove user data after 30-day grace period

## Problem Statement
Currently, user deletion may be immediate and irreversible, which can lead to:
- Accidental data loss
- No recovery option for mistakenly deleted accounts
- Compliance issues with data retention policies
- Loss of audit trail

## Proposed Solution

### Phase 1: Soft Delete (30-Day Grace Period)
When a user requests account deletion:
1. Set `deleted_at` timestamp on user record
2. Immediately revoke all active sessions and tokens
3. Mark user as inactive (`is_active = false`)
4. Anonymize/redact sensitive fields (email → `deleted_user_{uuid}@deleted.local` using random UUID)
5. Prevent login but retain all data for 30 days
6. Send confirmation email about deletion with recovery instructions

### Phase 2: Hard Delete (After 30 Days)
Automated cleanup job runs daily:
1. Identify users with `deleted_at > 30 days ago`
2. Cascade delete or anonymize associated records:
   - Remove user from all teams
   - Transfer owned secrets to team admin or delete if user was sole owner
   - Retain audit logs (anonymized) for compliance
   - Delete refresh tokens, password reset tokens
3. Permanently delete user record
4. Log deletion in audit trail

## Database Schema Changes

### Update `users` table:
```sql
ALTER TABLE users ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE NULL;
CREATE INDEX idx_users_deleted_at ON users(deleted_at) WHERE deleted_at IS NOT NULL;
```

### Queries will need updates:
```sql
-- Active users only
SELECT * FROM users WHERE deleted_at IS NULL;

-- Soft deleted users pending hard delete
SELECT * FROM users 
WHERE deleted_at IS NOT NULL 
  AND deleted_at > NOW() - INTERVAL '30 days';

-- Users ready for hard delete
SELECT * FROM users 
WHERE deleted_at IS NOT NULL 
  AND deleted_at <= NOW() - INTERVAL '30 days';
```

## Implementation Tasks

### Backend Changes
- [ ] Add `deleted_at` column to users table (Alembic migration)
- [ ] Update User model with soft delete support
- [ ] Create `soft_delete_user()` service method
- [ ] Create `hard_delete_user()` service method
- [ ] Update all user queries to filter `deleted_at IS NULL`
- [ ] Implement account recovery endpoint (within 30 days)
- [ ] Create background job for hard delete cleanup
- [ ] Update authentication to reject soft-deleted users
- [ ] Handle cascade deletion/transfer of user-owned resources

### API Endpoints
- [ ] `DELETE /api/v1/users/me` - Soft delete current user
- [ ] `POST /api/v1/users/me/recover` - Recover soft-deleted account (within 30 days)
- [ ] Admin endpoint: `DELETE /api/v1/admin/users/{id}/hard-delete` - Force hard delete

### Frontend Changes
- [ ] Add account deletion confirmation modal
- [ ] Show 30-day grace period information
- [ ] Implement account recovery page
- [ ] Display countdown timer for users in grace period (if they login somehow)

### Background Jobs
- [ ] Create scheduled task (daily) to hard delete expired users
- [ ] Add logging and monitoring for cleanup job
- [ ] Send notification 7 days before hard delete

### Email Notifications
- [ ] Email on soft delete: "Your account has been deleted"
- [ ] Email 7 days before hard delete: "Last chance to recover"
- [ ] Email on account recovery: "Your account has been restored"

### Testing
- [ ] Unit tests for soft delete logic
- [ ] Unit tests for hard delete logic
- [ ] Integration tests for cascade deletion
- [ ] Test account recovery flow
- [ ] Test cleanup job
- [ ] Test email notifications

## Security Considerations
- Immediately invalidate all sessions/tokens on soft delete
- Prevent soft-deleted users from logging in
- Ensure deleted user data is not exposed via API
- Audit log all deletion actions
- Consider GDPR "right to be forgotten" compliance

## Configuration
Add to application config:
```python
# .env
USER_SOFT_DELETE_RETENTION_DAYS=30
CLEANUP_JOB_SCHEDULE="0 2 * * *"  # Run at 2 AM daily
```

## Acceptance Criteria
- User can delete their account (soft delete)
- User cannot login after soft delete
- User can recover account within 30 days
- After 30 days, user data is permanently deleted (hard delete)
- Audit trail is maintained
- All associated resources are properly handled
- Email notifications are sent at appropriate times
- Background cleanup job runs successfully
- All tests pass

## Related Issues
- #1 Database Table Standards (for `deleted_at` column)
- #4 Security Standards for Auth (session invalidation)
- Future: Admin dashboard for user management
- Future: GDPR compliance improvements

## Migration Strategy
1. Deploy database migration (add `deleted_at` column)
2. Deploy backend code with soft delete logic
3. Deploy background cleanup job (initially in dry-run mode)
4. Monitor for 1 week
5. Enable actual hard delete in cleanup job
6. Deploy frontend updates

## References
- GDPR Right to Erasure: https://gdpr-info.eu/art-17-gdpr/
- Soft Delete Best Practices: https://www.postgresql.org/docs/current/ddl-partitioning.html
