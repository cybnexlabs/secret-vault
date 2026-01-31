import { z } from "zod";

export const AuditLogResponseSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  action: z.string(),
  resource_type: z.string(),
  resource_id: z.number().nullable(),
  team_id: z.number().nullable(),
  team_name: z.string().nullable().optional(),
  ip_address: z.string().nullable(),
  user_agent: z.string().nullable(),
  status: z.string().nullable().optional(),
  details: z.record(z.string(), z.any()).nullable().optional(),
  created_at: z.string(),
});

export type AuditLogResponse = z.infer<typeof AuditLogResponseSchema>;

export const AuditLogListResponseSchema = z.object({
  data: z.array(AuditLogResponseSchema),
  total: z.number(),
});

export type AuditLogListResponse = z.infer<typeof AuditLogListResponseSchema>;
