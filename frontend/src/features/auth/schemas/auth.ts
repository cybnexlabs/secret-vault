import { z } from "zod";
import { emailSchema } from "@/lib/zod-helpers";

export const TokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string().default("bearer"),
});

export const RegisterRequestSchema = z.object({
  email: emailSchema(),
  password: z.string().min(8),
});

export const LoginRequestSchema = z.object({
  email: emailSchema(),
  password: z.string().min(8),
});

export const LoginFormSchema = z.object({
  email: emailSchema(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type LoginFormValues = z.infer<typeof LoginFormSchema>;

export const ForgotPasswordFormSchema = z.object({
  email: emailSchema(),
});

export type ForgotPasswordFormValues = z.infer<typeof ForgotPasswordFormSchema>;

export const ChangePasswordFormSchema = z
  .object({
    token: z.string().min(6, "Reset token must be 6 characters").max(6, "Reset token must be 6 characters"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ChangePasswordFormValues = z.infer<typeof ChangePasswordFormSchema>;

export const ForgotPasswordRequestSchema = z.object({
  email: emailSchema(),
});

export const ResetPasswordRequestSchema = z.object({
  token: z.string(),
  new_password: z.string().min(8),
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
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
export type MessageResponse = z.infer<typeof MessageResponseSchema>;
