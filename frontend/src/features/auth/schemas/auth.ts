import { z } from "zod";

export const TokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string().default("bearer"),
});

export const RegisterRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const ForgotPasswordRequestSchema = z.object({
  email: z.string().email(),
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

export const RefreshTokenResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string().default("bearer"),
});

export type Token = z.infer<typeof TokenSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type RefreshTokenResponse = z.infer<typeof RefreshTokenResponseSchema>;
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
export type MessageResponse = z.infer<typeof MessageResponseSchema>;
