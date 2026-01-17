import { z } from "zod";

export const TokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string().default("bearer"),
});

export const GitHubCallbackSchema = z.object({
  code: z.string(),
  state: z.string().optional(),
});

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export type Token = z.infer<typeof TokenSchema>;
export type GitHubCallback = z.infer<typeof GitHubCallbackSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
