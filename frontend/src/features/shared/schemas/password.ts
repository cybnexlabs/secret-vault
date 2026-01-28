import { z } from "zod";

// NIST Password Requirements Constants
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 64;

/**
 * Password schema with NIST 3-of-4 validation
 * Requires 8-64 characters with at least 3 of: uppercase, lowercase, number, special character
 */
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Password must not exceed ${PASSWORD_MAX_LENGTH} characters`)
  .refine(
    (password) => {
      const hasUpperCase = /[A-Z]/.test(password);
      const hasLowerCase = /[a-z]/.test(password);
      const hasNumber = /\d/.test(password);
      const hasSpecialChar = /[!@#$%^&*\-_+=]/.test(password);

      const charClassCount = [hasUpperCase, hasLowerCase, hasNumber, hasSpecialChar].filter(
        Boolean
      ).length;
      return charClassCount >= 3;
    },
    {
      message:
        "Password must contain characters from at least 3 of the following: uppercase letters, lowercase letters, numbers, special characters (!@#$%^&*-_+=)",
    }
  );
