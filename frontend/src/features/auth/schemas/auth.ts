import { z } from "zod";
import { emailSchema } from "@/lib/zod-helpers";

// NIST Password Requirements Constants
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 64;

const passwordSchema = z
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

export const TokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string().default("bearer"),
});

export const RegisterRequestSchema = z.object({
  email: emailSchema(),
  password: passwordSchema,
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
