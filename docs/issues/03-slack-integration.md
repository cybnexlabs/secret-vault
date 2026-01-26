# Slack Integration

## Issue Type
**Feature**

## Priority
**Medium**

## Description
Integrate SecretVault with Slack to enable real-time notifications, alerts, and team collaboration features.

## Problem Statement
Teams need instant visibility into critical secret management events such as:
- Secret access and modifications
- Security alerts and anomalies
- Secret rotation reminders
- Audit events requiring attention
- Team member changes

Currently, users must check the SecretVault dashboard or email for this information, which can lead to delayed responses to security events.

## Proposed Solution

### Core Features

#### 1. Slack Notifications
Send notifications to Slack channels for:
- **Security Events**:
  - Failed login attempts (threshold-based)
  - New device/location access
  - Permission changes
  - API key generation
- **Secret Events**:
  - Secret created/updated/deleted
  - Secret accessed (configurable per-secret)
  - Secret rotation completed/failed
  - Secret expiration warnings (7 days, 1 day)
- **Team Events**:
  - Team member added/removed
  - Role changes
  - Team settings modified

#### 2. Slack Commands (Bot)
Implement Slack slash commands:
- `/secretvault status` - Check secret rotation status
- `/secretvault rotate <secret-name>` - Trigger manual rotation
- `/secretvault audit [user]` - Get recent audit logs
- `/secretvault access <secret-name>` - Request temporary access (with approval workflow)
- `/secretvault help` - Show available commands

#### 3. Interactive Components
- Approval buttons for access requests
- Quick actions for common tasks
- Alert acknowledgment

## Implementation Tasks

### Backend Changes

#### Database Schema
- [ ] Create `slack_workspaces` table
  - `id`, `team_id`, `workspace_id`, `access_token`, `bot_user_id`, `webhook_url`
  - `created_at`, `updated_at`, `deleted_at`
- [ ] Create `slack_notification_settings` table
  - `id`, `team_id`, `channel_id`, `notification_type`, `is_enabled`
  - Notification types: security, secrets, team, audit
- [ ] Create Alembic migration

#### Slack App Configuration
- [ ] Create Slack App in Slack API portal
- [ ] Configure OAuth scopes:
  - `chat:write` - Send messages
  - `commands` - Slash commands
  - `channels:read` - List channels
  - `users:read` - User information
  - `incoming-webhook` - Webhook support
- [ ] Set up Event Subscriptions endpoint
- [ ] Configure Slash Commands
- [ ] Configure Interactive Components

#### API Implementation
- [ ] OAuth integration endpoints:
  - `GET /api/v1/integrations/slack/install` - Initiate OAuth
  - `GET /api/v1/integrations/slack/callback` - OAuth callback
  - `DELETE /api/v1/integrations/slack/disconnect` - Remove integration
- [ ] Notification settings endpoints:
  - `GET /api/v1/integrations/slack/settings`
  - `PUT /api/v1/integrations/slack/settings`
- [ ] Webhook endpoints:
  - `POST /api/v1/integrations/slack/events` - Slack events
  - `POST /api/v1/integrations/slack/commands` - Slash commands
  - `POST /api/v1/integrations/slack/interactions` - Interactive components

#### Service Layer
- [ ] Create `SlackService` class
  - `send_notification(team_id, channel, message, attachments)`
  - `handle_command(command, user, params)`
  - `verify_request(headers, body)` - Slack signature verification
- [ ] Create notification templates for each event type
- [ ] Implement rate limiting for Slack API calls
- [ ] Add retry logic with exponential backoff

#### Event Hooks
- [ ] Hook into audit log system to trigger notifications
- [ ] Add notification triggers to secret operations
- [ ] Add notification triggers to auth events
- [ ] Add notification triggers to team operations

### Frontend Changes
- [ ] Add "Integrations" section in settings
- [ ] Slack integration setup page:
  - "Add to Slack" button
  - Connected workspace display
  - Disconnect option
- [ ] Notification settings UI:
  - Toggle switches for notification types
  - Channel selection dropdown
  - Test notification button
- [ ] Show Slack integration status on dashboard

### Slack App Components
- [ ] Implement slash command handlers
- [ ] Create interactive message templates
- [ ] Implement approval workflow buttons
- [ ] Add help command documentation
- [ ] Create app home page (optional)

### Configuration
```python
# .env
SLACK_CLIENT_ID=your_client_id
SLACK_CLIENT_SECRET=your_client_secret
SLACK_SIGNING_SECRET=your_signing_secret
SLACK_REDIRECT_URI=https://app.secretvault.io/api/v1/integrations/slack/callback
```

### Testing
- [ ] Unit tests for SlackService
- [ ] Integration tests for OAuth flow
- [ ] Test notification delivery
- [ ] Test slash commands
- [ ] Test interactive components
- [ ] Test signature verification
- [ ] Test rate limiting
- [ ] Mock Slack API for tests

## Security Considerations
- **Verify Slack Requests**: Always verify request signatures using signing secret
- **Secure Token Storage**: Encrypt Slack access tokens in database
- **Rate Limiting**: Implement rate limiting to prevent abuse
- **Audit Logging**: Log all Slack integration actions
- **Permission Checks**: Verify user permissions before executing commands
- **Sensitive Data**: Never send secret values to Slack, only metadata
- **OAuth Security**: Use state parameter to prevent CSRF attacks

## User Experience

### Setup Flow
1. User navigates to Settings → Integrations → Slack
2. Clicks "Add to Slack" button
3. Redirected to Slack OAuth page
4. Authorizes SecretVault app
5. Redirected back to SecretVault
6. Selects notification channel
7. Configures notification preferences
8. Receives test notification in Slack

### Notification Example
```
🔐 SecretVault - Secret Updated

Secret: production-api-key
Action: Value rotated
User: john.doe@company.com
Time: 2026-01-26 11:43 UTC

[View Details] [Audit Log]
```

### Command Example
```
User: /secretvault status
Bot: 📊 Rotation Status
     ✅ database-password - Rotated 5 days ago (Next: 85 days)
     ⚠️  api-key - Rotated 87 days ago (Needs rotation soon)
     ❌ legacy-token - Rotated 200 days ago (OVERDUE)
```

## Acceptance Criteria
- Slack workspace can be connected via OAuth
- Notifications are sent for configured event types
- Slash commands work correctly
- Interactive components function properly
- All Slack requests are verified for security
- Users can configure notification preferences
- Integration can be disconnected cleanly
- All tests pass
- Documentation is complete

## Related Issues
- Future: Microsoft Teams integration
- Future: Discord integration
- Future: Email digest as alternative to Slack
- Future: Webhook integration for custom tools

## Optional Enhancements (Future)
- [ ] Slack App Directory listing
- [ ] Multi-channel support (different events to different channels)
- [ ] User-specific DM notifications
- [ ] Scheduled reports in Slack
- [ ] Slack thread support for related events
- [ ] Rich formatting with blocks and attachments

## Documentation Needs
- Setup guide for Slack integration
- List of available slash commands
- Notification types and configuration
- Troubleshooting guide
- Security best practices

## References
- Slack API Documentation: https://api.slack.com/
- Slack OAuth Flow: https://api.slack.com/authentication/oauth-v2
- Slack Slash Commands: https://api.slack.com/interactivity/slash-commands
- Slack Interactive Components: https://api.slack.com/interactivity
- Slack Security: https://api.slack.com/authentication/verifying-requests-from-slack
