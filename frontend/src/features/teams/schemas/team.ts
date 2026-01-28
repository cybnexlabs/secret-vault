import { z } from "zod";
import { UserResponseSchema } from "@/features/auth/schemas/user";

export const TeamCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
});

export const TeamFormSchema = z.object({
  name: z.string().min(1, "Team name is required"),
  description: z.string(),
});

export type TeamFormValues = z.infer<typeof TeamFormSchema>;

export const TeamUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
});

export const TeamResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  owner_id: z.number(),
  billing_customer_id: z.string().nullable().optional(),
  plan: z.string(),
  created_at: z.string(),
});

export const TeamMemberCreateSchema = z.object({
  user_id: z.number(),
  role: z.enum(["admin", "developer", "viewer"]).default("developer"),
});

export const TeamMemberResponseSchema = z.object({
  id: z.number(),
  team_id: z.number(),
  user_id: z.number(),
  role: z.enum(["admin", "developer", "viewer"]),
  joined_at: z.string(),
  user: UserResponseSchema.optional(),
});

export const TeamWithMembersSchema = TeamResponseSchema.extend({
  members: z.array(TeamMemberResponseSchema),
});

export const TeamStatsSchema = z.object({
  members_count: z.number(),
  secrets_count: z.number(),
  api_requests_count: z.number(),
});

export type TeamCreate = z.infer<typeof TeamCreateSchema>;
export type TeamUpdate = z.infer<typeof TeamUpdateSchema>;
export type TeamResponse = z.infer<typeof TeamResponseSchema>;
export type TeamMemberCreate = z.infer<typeof TeamMemberCreateSchema>;
export type TeamMemberResponse = z.infer<typeof TeamMemberResponseSchema>;
export type TeamWithMembers = z.infer<typeof TeamWithMembersSchema>;
export type TeamStats = z.infer<typeof TeamStatsSchema>;
