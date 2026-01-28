import { z } from "zod";
import { emailSchema } from "@/lib/zod-helpers";
import {
  passwordSchema,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
} from "@/features/shared/schemas/password";
import { optionalUsernameSchema } from "@/features/shared/schemas/username";

// Re-export for backwards compatibility
export { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH };

export const TokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string().default("bearer"),
});

export const RegisterRequestSchema = z.object({
  email: emailSchema(),
  password: passwordSchema,
  username: z.string().optional(),
});

export const LoginRequestSchema = z.object({
  email: emailSchema(),
  password: z.string().min(PASSWORD_MIN_LENGTH),
});

export const LoginFormSchema = z.object({
  email: emailSchema(),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
});

export type LoginFormValues = z.infer<typeof LoginFormSchema>;

export const SignupFormSchema = z
  .object({
    username: optionalUsernameSchema,
    email: emailSchema(),
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupFormValues = z.infer<typeof SignupFormSchema>;

export const ForgotPasswordRequestSchema = z.object({
  email: emailSchema(),
});

export const ForgotPasswordFormSchema = ForgotPasswordRequestSchema;

export const ResetPasswordRequestSchema = z.object({
  token: z.string(),
  new_password: passwordSchema,
});

export const ChangePasswordFormSchema = z
  .object({
    token: z.string().length(6, "Reset token must be exactly 6 characters"),
    newPassword: passwordSchema,
    confirmPassword: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const MessageResponseSchema = z.object({
  message: z.string(),
});

export const RegisterResponseSchema = z.object({
  user_id: z.number(),
  email: z.string(),
  access_token: z.string(),
  token_type: z.string().default("bearer"),
});

export const LoginResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string().default("bearer"),
  user: z.object({
    id: z.number(),
    email: z.string(),
    is_active: z.boolean(),
  }),
});

export type Token = z.infer<typeof TokenSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;
export type ForgotPasswordFormValues = z.infer<typeof ForgotPasswordFormSchema>;
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
export type ChangePasswordFormValues = z.infer<typeof ChangePasswordFormSchema>;
export type MessageResponse = z.infer<typeof MessageResponseSchema>;
