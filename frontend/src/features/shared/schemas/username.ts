import { z } from "zod";

// Username validation constants (match backend)
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const USERNAME_PATTERN = /^[a-zA-Z0-9_-]+$/;

// Restricted usernames (match backend)
const RESTRICTED_USERNAMES = new Set([
  "admin",
  "administrator",
  "system",
  "root",
  "support",
  "help",
  "api",
  "www",
  "ftp",
  "mail",
  "smtp",
  "pop",
  "imap",
  "test",
  "guest",
  "user",
  "moderator",
  "mod",
]);

/**
 * Username validation schema
 * Rules:
 * - 3-20 characters
 * - Only alphanumeric, dashes, and underscores
 * - Not a restricted word
 */
export const usernameSchema = z
  .string()
  .min(USERNAME_MIN_LENGTH, `Username must be at least ${USERNAME_MIN_LENGTH} characters`)
  .max(USERNAME_MAX_LENGTH, `Username must not exceed ${USERNAME_MAX_LENGTH} characters`)
  .regex(
    USERNAME_PATTERN,
    "Username can only contain alphanumeric characters, dashes, and underscores"
  )
  .refine(
    (username) => !RESTRICTED_USERNAMES.has(username.toLowerCase()),
    "This username is restricted and cannot be used"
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
