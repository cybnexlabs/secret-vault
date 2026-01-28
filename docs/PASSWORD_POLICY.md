# Password Policy

## Overview

This document defines the password policy for SecretVault, based on the NIST Digital Identity Guidelines (NIST SP 800-63B). Strong passwords are essential for protecting user accounts and sensitive data stored in the vault.

## Password Requirements

All passwords created in SecretVault must meet the following requirements:

### Length Requirements
- **Minimum Length**: 8 characters
- **Maximum Length**: 64 characters

### Character Composition Requirements
Passwords must contain characters from **all four** of the following character classes:

1. **Uppercase Letters**: A-Z
2. **Lowercase Letters**: a-z
3. **Numbers**: 0-9
4. **Special Characters**: `!@#$%^&*-_+=`

### Additional Security Measures

#### Prohibited Passwords
Passwords must not contain:
- Commonly used passwords (e.g., "Password123!", "Welcome1!")
- Sequential patterns (e.g., "12345678", "abcdefgh")
- Repetitive patterns (e.g., "aaaaaaaa", "11111111")
- Dictionary words with simple substitutions (e.g., "P@ssw0rd")

#### Best Practices
While not enforced by the system, users are strongly encouraged to:
- Use unique passwords for SecretVault (not reused from other services)
- Consider using a password manager to generate and store complex passwords
- Enable multi-factor authentication when available
- Change passwords if they suspect compromise

## Password Validation

### Registration and Password Reset
All passwords are validated during:
- New account registration
- Password reset operations
- Password change operations

### Real-time Feedback
The signup form provides real-time validation feedback:
- **Red text**: Indicates an unfulfilled requirement
- **Purple text**: Indicates a fulfilled requirement

This visual feedback helps users create compliant passwords efficiently.

## Implementation

### Frontend Validation
The frontend performs client-side validation to provide immediate feedback to users. This validation checks:
- Character length (8-64 characters)
- Presence of uppercase letters
- Presence of lowercase letters
- Presence of numbers
- Presence of special characters

### Backend Validation
The backend performs server-side validation to ensure security. All passwords submitted to the API are validated before being accepted, regardless of frontend validation status.

### Password Storage
Passwords are never stored in plain text. All passwords are:
- Hashed using bcrypt with a secure work factor
- Salted with a unique salt per password
- Stored only as secure hashes in the database

## Compliance

This password policy is designed to comply with:
- **NIST SP 800-63B**: Digital Identity Guidelines
- **OWASP**: Password Storage Cheat Sheet
- Industry best practices for password security

## Policy Updates

This policy may be updated periodically to reflect:
- Changes in NIST guidelines
- Emerging security threats
- User feedback and usability improvements

Users will not be required to change existing passwords when policy updates occur, unless specifically required for security reasons.

## Support

If you have questions about this password policy or need assistance creating a compliant password, please contact support or refer to the application's help documentation.
