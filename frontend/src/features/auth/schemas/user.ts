import { z } from "zod";

export const UserResponseSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  github_username: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const UserCreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  github_username: z.string().nullable().optional(),
});

export const UserUpdateSchema = z.object({
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  github_username: z.string().nullable().optional(),
  is_active: z.boolean().optional(),
});

export type UserResponse = z.infer<typeof UserResponseSchema>;
export type UserCreate = z.infer<typeof UserCreateSchema>;
export type UserUpdate = z.infer<typeof UserUpdateSchema>;
