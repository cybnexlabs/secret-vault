import { z } from "zod";
import { passwordSchema, PASSWORD_MIN_LENGTH } from "@/features/shared/schemas/password";
import { optionalUsernameSchema } from "@/features/shared/schemas/username";

// Validation regex patterns
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^https?:\/\/.+/;

// User detail response from backend
export const UserDetailResponseSchema = z.object({
  id: z.number(),
  email: z.string().refine((val) => EMAIL_REGEX.test(val), "Invalid email"),
  username: z.string().nullable(),
  github_username: z.string().nullable(),
  github_id: z.number().nullable(),
  avatar_url: z
    .string()
    .refine((val) => URL_REGEX.test(val), "Invalid URL")
    .nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
  teams_count: z.number(),
});

export type UserDetailResponse = z.infer<typeof UserDetailResponseSchema>;

// Profile update schema
export const UserProfileUpdateSchema = z.object({
  username: z.string().nullable().optional(),
  github_username: z.string().nullable().optional(),
  avatar_url: z
    .string()
    .refine((val) => URL_REGEX.test(val), "Invalid URL")
    .nullable()
    .optional(),
});

export type UserProfileUpdate = z.infer<typeof UserProfileUpdateSchema>;

// Profile form schema (for form validation)
export const ProfileFormSchema = z.object({
  username: optionalUsernameSchema,
  github_username: z.string().optional(),
  avatar_url: z
    .string()
    .refine((val) => URL_REGEX.test(val), "Invalid URL")
    .optional()
    .or(z.literal("")),
});

export type ProfileFormValues = z.infer<typeof ProfileFormSchema>;

// Password change schemas
export const PasswordChangeRequestSchema = z.object({
  current_password: z.string().min(1, "Current password is required"),
  new_password: passwordSchema,
});

export type PasswordChangeRequest = z.infer<typeof PasswordChangeRequestSchema>;

export const PasswordChangeFormSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: passwordSchema,
    confirm_password: z.string().min(PASSWORD_MIN_LENGTH),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export type PasswordChangeFormValues = z.infer<typeof PasswordChangeFormSchema>;

// Account deletion schemas
export const AccountDeleteRequestSchema = z.object({
  password: z.string().min(1, "Password is required"),
  confirmation: z.literal("DELETE MY ACCOUNT"),
});

export type AccountDeleteRequest = z.infer<typeof AccountDeleteRequestSchema>;

export const DeleteAccountFormSchema = z.object({
  password: z.string().min(1, "Password is required"),
  confirmation: z.string().min(1, "Confirmation text is required"),
});

export type DeleteAccountFormValues = z.infer<typeof DeleteAccountFormSchema>;
