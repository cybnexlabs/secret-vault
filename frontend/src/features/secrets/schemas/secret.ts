import { z } from "zod";

export const SecretCreateSchema = z.object({
  name: z.string().min(1),
  value: z.string().min(1),
  team_id: z.number(),
  key_type: z.string().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  rotation_schedule: z.string().nullable().optional(),
});

export const SecretUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  value: z.string().min(1).optional(),
  key_type: z.string().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  rotation_schedule: z.string().nullable().optional(),
});

export const SecretResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  team_id: z.number(),
  key_type: z.string().nullable(),
  expires_at: z.string().nullable(),
  rotation_schedule: z.string().nullable(),
  encryption_version: z.number(),
  last_rotated_at: z.string().nullable(),
  created_by: z.number().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const SecretDecryptedSchema = z.object({
  id: z.number(),
  name: z.string(),
  value: z.string(),
  team_id: z.number(),
  key_type: z.string().nullable(),
  expires_at: z.string().nullable(),
  rotation_schedule: z.string().nullable(),
  encryption_version: z.number(),
  last_rotated_at: z.string().nullable(),
  created_by: z.number().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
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

export const SecretVersionSchema = z.object({
  id: z.number(),
  secret_id: z.number(),
  version: z.number(),
  value_hash: z.string(),
  encryption_version: z.number(),
  created_by: z.number().nullable(),
  created_at: z.string(),
  change_reason: z.string().nullable(),
  rolled_back_at: z.string().nullable(),
  rolled_back_by: z.number().nullable(),
});

export const SecretLogSchema = z.object({
  id: z.number(),
  secret_id: z.number().nullable(),
  secret_name: z.string().nullable(),
  team_id: z.number(),
  user_id: z.number().nullable(),
  action: z.string(),
  ip_address: z.string().nullable(),
  user_agent: z.string().nullable(),
  geo_country: z.string().nullable(),
  geo_city: z.string().nullable(),
  compliance_tags: z.record(z.string(), z.any()).nullable(),
  retention_until: z.string().nullable(),
  previous_hash: z.string().nullable(),
  log_hash: z.string(),
  version_before: z.number().nullable(),
  version_after: z.number().nullable(),
  change_summary: z.record(z.string(), z.any()).nullable(),
  status: z.string(),
  error_message: z.string().nullable(),
  created_at: z.string(),
});

export const SecretStatsSchema = z.object({
  total_count: z.number(),
  active_count: z.number(),
  expiring_soon_count: z.number(),
});

export type SecretStats = z.infer<typeof SecretStatsSchema>;
export type SecretFormValues = z.infer<typeof SecretFormSchema>;
export type SecretCreate = z.infer<typeof SecretCreateSchema>;
export type SecretUpdate = z.infer<typeof SecretUpdateSchema>;
export type SecretResponse = z.infer<typeof SecretResponseSchema>;
export type SecretDecrypted = z.infer<typeof SecretDecryptedSchema>;
export type SecretVersion = z.infer<typeof SecretVersionSchema>;
export type SecretLog = z.infer<typeof SecretLogSchema>;
