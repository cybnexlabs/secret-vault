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
  created_at: z.string(),
  updated_at: z.string(),
  last_rotated_at: z.string().nullable(),
});

export const SecretDecryptedSchema = z.object({
  id: z.number(),
  key: z.string(),
  value: z.string(),
  team_id: z.number(),
  description: z.string().nullable(),
  created_by: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
  last_rotated_at: z.string().nullable(),
});

export const SecretFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  value: z.string().min(1, "Value is required"),
  type: z.enum(["API Key", "Password", "Token"]),
  team: z.string().min(1, "Team is required"),
  autoRotate: z.boolean(),
  rotationDays: z.string(),
  permissions: z.object({
    read: z.boolean(),
    write: z.boolean(),
    rotate: z.boolean(),
  }),
});

export type SecretFormValues = z.infer<typeof SecretFormSchema>;
export type SecretCreate = z.infer<typeof SecretCreateSchema>;
export type SecretUpdate = z.infer<typeof SecretUpdateSchema>;
export type SecretResponse = z.infer<typeof SecretResponseSchema>;
export type SecretDecrypted = z.infer<typeof SecretDecryptedSchema>;
