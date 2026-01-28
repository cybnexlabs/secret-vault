import { z } from "zod";

// NIST Password Requirements Constants
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 64;

/**
 * Validates individual password requirements.
 * Used for both schema validation and dynamic UI feedback.
 */
export const validatePasswordRequirements = (password: string) => {
  return {
    hasMinLength: password.length >= PASSWORD_MIN_LENGTH,
    hasMaxLength: password.length <= PASSWORD_MAX_LENGTH,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*\-_+=]/.test(password),
  };
};

/**
 * Password schema with NIST-compliant validation.
 * Requires all four character classes as per PASSWORD_POLICY.md:
 * - Uppercase letters (A-Z)
 * - Lowercase letters (a-z)
 * - Numbers (0-9)
 * - Special characters (!@#$%^&*-_+=)
 */
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Password must not exceed ${PASSWORD_MAX_LENGTH} characters`)
  .refine(
    (password) => {
      const requirements = validatePasswordRequirements(password);
      return (
        requirements.hasUpperCase &&
        requirements.hasLowerCase &&
        requirements.hasNumber &&
        requirements.hasSpecialChar
      );
    },
    {
      message:
        "Password must contain all of the following: uppercase letter, lowercase letter, number, and special character (!@#$%^&*-_+=)",
    }
  );
