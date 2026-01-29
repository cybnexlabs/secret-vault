import { z } from "zod";
import { emailSchema } from "@/lib/zod-helpers";

export const UserResponseSchema = z.object({
  id: z.number(),
  email: emailSchema(),
  username: z.string().nullable(),
  github_username: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const UserCreateSchema = z.object({
  email: emailSchema(),
  password: z.string().min(8),
  username: z.string().nullable().optional(),
  github_username: z.string().nullable().optional(),
});

export const UserUpdateSchema = z.object({
  email: emailSchema().optional(),
  password: z.string().min(8).optional(),
  username: z.string().nullable().optional(),
  github_username: z.string().nullable().optional(),
  is_active: z.boolean().optional(),
});

export type UserResponse = z.infer<typeof UserResponseSchema>;
export type UserCreate = z.infer<typeof UserCreateSchema>;
export type UserUpdate = z.infer<typeof UserUpdateSchema>;
