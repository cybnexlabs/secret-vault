import { z } from "zod";

// Username validation constants (match backend format rules)
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const USERNAME_PATTERN = /^[a-zA-Z0-9_-]+$/;

/**
 * Username validation schema
 * Rules:
 * - 3-20 characters
 * - Only alphanumeric, dashes, and underscores
 * Note: Restricted words and availability are validated on backend only
 */
export const usernameSchema = z
  .string()
  .min(USERNAME_MIN_LENGTH, `Username must be at least ${USERNAME_MIN_LENGTH} characters`)
  .max(USERNAME_MAX_LENGTH, `Username must not exceed ${USERNAME_MAX_LENGTH} characters`)
  .regex(
    USERNAME_PATTERN,
    "Username can only contain alphanumeric characters, dashes, and underscores"
  );

/**
 * Optional username schema for forms
 */
export const optionalUsernameSchema = z
  .string()
  .optional()
  .refine(
    (username) => {
      if (!username || username.trim() === "") return true;
      try {
        usernameSchema.parse(username);
        return true;
      } catch {
        return false;
      }
    },
    {
      message: "Invalid username format",
    }
  );
