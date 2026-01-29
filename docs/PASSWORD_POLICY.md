# Password Policy

## Overview

SecretVault implements a robust password policy based on NIST (National Institute of Standards and Technology) guidelines to ensure strong account security while maintaining usability.

## Password Requirements

All user passwords must meet the following criteria:

### Length Requirements
- **Minimum Length**: 8 characters
- **Maximum Length**: 64 characters

### Complexity Requirements (3-of-4 Rule)

Passwords must contain characters from at least **3 of the following 4 categories**:

1. **Uppercase Letters** (A-Z)
2. **Lowercase Letters** (a-z)
3. **Numbers** (0-9)
4. **Special Characters** (!@#$%^&*-_+=)

#### Valid Password Examples
- `Password123` ✓ (uppercase, lowercase, numbers)
- `MySecure!Pass` ✓ (uppercase, lowercase, special)
- `secure@pass99` ✓ (lowercase, numbers, special)
- `STRONG#Pass7` ✓ (uppercase, lowercase, numbers, special - all 4)

#### Invalid Password Examples
- `password` ✗ (only lowercase - needs 2 more categories)
- `PASSWORD` ✗ (only uppercase - needs 2 more categories)
- `12345678` ✗ (only numbers - needs 2 more categories)
- `Pass1` ✗ (less than 8 characters)

## Rationale and Best Practices

### NIST-Based Approach

Our password policy is aligned with [NIST Special Publication 800-63B](https://pages.nist.gov/800-63-3/sp800-63b.html) Digital Identity Guidelines, which emphasizes:

1. **Length over complexity**: Longer passwords are generally stronger than shorter, complex ones
2. **User-friendly requirements**: Avoiding overly complex rules that lead to weak, predictable passwords
3. **No mandatory periodic changes**: Password expiration without cause can lead to weaker passwords
4. **Allow all printable characters**: Not restricting character sets unnecessarily

### Why 3-of-4 Instead of All 4?

The 3-of-4 rule provides several benefits:

- **Improved Usability**: Users can create memorable passwords without being forced to include all character types
- **Reduced Predictability**: Strict "must include all" rules often result in predictable patterns (e.g., "Password1!")
- **Adequate Security**: Three character classes provide sufficient entropy for strong passwords
- **Flexibility**: Users can choose character combinations that work best for them

### Security Best Practices

#### For Users
1. **Use a Password Manager**: Generate and store unique, random passwords for each service
2. **Avoid Personal Information**: Don't use names, birthdays, or other easily guessable information
3. **Unique Passwords**: Never reuse passwords across different services
4. **Enable 2FA**: When available, use two-factor authentication for additional security
5. **Passphrases**: Consider using long passphrases (e.g., "correct-horse-battery-staple")

#### For Administrators
1. **No Password Hints**: Password hints often reveal too much information
2. **Secure Storage**: All passwords are hashed using bcrypt with appropriate work factors
3. **Rate Limiting**: Login attempts are rate-limited to prevent brute-force attacks
4. **Breach Detection**: Monitor for compromised credentials (future enhancement)

## Additional Security Measures

SecretVault implements multiple layers of security beyond password requirements:

- **Bcrypt Hashing**: Passwords are hashed with bcrypt using a strong work factor
- **Secure Transmission**: All authentication occurs over HTTPS
- **Session Management**: JWT tokens with appropriate expiration times
- **Account Lockout**: Protection against brute-force attacks
- **Audit Logging**: All authentication events are logged for security monitoring

## Password Changes

### When to Change Your Password

You should change your password if:
- You suspect your account has been compromised
- You've used the password on another service that was breached
- You shared your password (intentionally or accidentally)
- You used the password on an unsecured network

### How Often to Change Your Password

**We do not require periodic password changes.** According to NIST guidelines, mandatory periodic password changes can:
- Lead to weaker passwords (users make small, predictable modifications)
- Cause password reuse across services
- Reduce overall security

Instead, we encourage users to:
- Use unique, strong passwords
- Enable two-factor authentication
- Use a password manager
- Monitor for breach notifications

## Compliance and Standards

This password policy complies with:
- NIST SP 800-63B Digital Identity Guidelines
- OWASP Authentication Cheat Sheet
- CIS Critical Security Controls
- Industry best practices for SaaS applications

## References

- [NIST SP 800-63B](https://pages.nist.gov/800-63-3/sp800-63b.html) - Digital Identity Guidelines
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [Microsoft Password Guidance](https://www.microsoft.com/en-us/research/publication/password-guidance/)

## Updates

This policy is reviewed periodically and updated as security best practices evolve.

**Last Updated**: January 2026
