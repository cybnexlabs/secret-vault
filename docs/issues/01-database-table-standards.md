# Database Table Standards

## Issue Type
**Feature / Enhancement**

## Priority
**Medium**

## Description
Establish and document standardized table naming conventions, column naming patterns, and database schema best practices for the SecretVault project.

## Problem Statement
Currently, the database schema may lack consistent naming conventions and standardization across tables. This can lead to:
- Inconsistent table and column naming
- Difficulty in understanding relationships between tables
- Maintenance challenges as the project scales
- Potential confusion for new developers

## Proposed Solution

### 1. Table Naming Standards
- Use lowercase with underscores (snake_case): `user_secrets`, `audit_logs`
- Use plural nouns for tables: `users`, `teams`, `secrets`
- Junction tables should combine both table names: `team_members`, `secret_permissions`

### 2. Column Naming Standards
- Use lowercase with underscores (snake_case)
- Primary keys: `id` (integer/UUID)
- Foreign keys: `{table_name}_id` (e.g., `user_id`, `team_id`)
- Timestamps: `created_at`, `updated_at`, `deleted_at`
- Boolean fields: Use `is_` or `has_` prefix: `is_active`, `has_verified_email`

### 3. Required Columns for All Tables
- `id`: Primary key (UUID or BigInt)
- `created_at`: Timestamp with timezone (NOT NULL, DEFAULT NOW())
- `updated_at`: Timestamp with timezone (NOT NULL, DEFAULT NOW(), with update trigger)

### 4. Soft Delete Support
- `deleted_at`: Timestamp with timezone (NULL by default)
- When implementing soft delete, this column should be set instead of removing the row

### 5. Index Standards
- Primary keys automatically indexed
- Foreign keys should have indexes
- Frequently queried columns should have indexes
- Composite indexes for common query patterns

## Implementation Tasks
- [ ] Document table naming conventions in `/docs/DATABASE_STANDARDS.md`
- [ ] Audit existing database schema for compliance
- [ ] Create migration scripts to rename non-compliant tables/columns
- [ ] Update SQLAlchemy models to match standards
- [ ] Add database documentation generator
- [ ] Create database schema diagram
- [ ] Update contributing guidelines with database standards

## Acceptance Criteria
- All tables follow the naming convention standards
- All tables have `id`, `created_at`, and `updated_at` columns
- Documentation is complete and accessible
- Existing data is preserved through migrations
- All tests pass after schema updates

## Technical Notes
- Use Alembic for all schema migrations
- Ensure backward compatibility during migrations
- Add database constraints where appropriate (NOT NULL, UNIQUE, CHECK)
- Consider partitioning strategy for large tables (audit_logs)

## Related Issues
- #2 User Soft Delete Implementation
- Future: Table partitioning strategy
- Future: Database performance optimization

## References
- PostgreSQL Naming Conventions: https://www.postgresql.org/docs/current/sql-syntax-lexical.html
- SQLAlchemy Best Practices: https://docs.sqlalchemy.org/en/20/
