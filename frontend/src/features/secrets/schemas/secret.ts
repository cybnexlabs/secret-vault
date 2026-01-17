import { z } from "zod";

export const SecretCreateSchema = z.object({
  key: z.string().min(1),
  value: z.string().min(1),
  team_id: z.number(),
  description: z.string().nullable().optional(),
});

export const SecretUpdateSchema = z.object({
  key: z.string().min(1).optional(),
  value: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
});

export const SecretResponseSchema = z.object({
  id: z.number(),
  key: z.string(),
  team_id: z.number(),
  description: z.string().nullable(),
  created_by: z.number(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  last_rotated_at: z.string().datetime().nullable(),
});

export const SecretDecryptedSchema = z.object({
  id: z.number(),
  key: z.string(),
  value: z.string(),
  team_id: z.number(),
  description: z.string().nullable(),
  created_by: z.number(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  last_rotated_at: z.string().datetime().nullable(),
});

export type SecretCreate = z.infer<typeof SecretCreateSchema>;
export type SecretUpdate = z.infer<typeof SecretUpdateSchema>;
export type SecretResponse = z.infer<typeof SecretResponseSchema>;
export type SecretDecrypted = z.infer<typeof SecretDecryptedSchema>;
