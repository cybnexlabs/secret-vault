import { z } from "zod";

export const AuditLogResponseSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  action: z.string(),
  resource_type: z.string(),
  resource_id: z.number().nullable(),
  team_id: z.number().nullable(),
  ip_address: z.string().nullable(),
  user_agent: z.string().nullable(),
  created_at: z.string().datetime(),
});

export type AuditLogResponse = z.infer<typeof AuditLogResponseSchema>;
