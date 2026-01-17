import { z } from "zod";
import { UserResponseSchema } from "@/features/auth/schemas/user";

export const TeamCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
});

export const TeamUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
});

export const TeamResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  created_by: z.number(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const TeamMemberCreateSchema = z.object({
  user_id: z.number(),
  role: z.enum(["admin", "member"]).default("member"),
});

export const TeamMemberResponseSchema = z.object({
  id: z.number(),
  team_id: z.number(),
  user_id: z.number(),
  role: z.enum(["admin", "member"]),
  joined_at: z.string().datetime(),
  user: UserResponseSchema.optional(),
});

export const TeamWithMembersSchema = TeamResponseSchema.extend({
  members: z.array(TeamMemberResponseSchema),
});

export type TeamCreate = z.infer<typeof TeamCreateSchema>;
export type TeamUpdate = z.infer<typeof TeamUpdateSchema>;
export type TeamResponse = z.infer<typeof TeamResponseSchema>;
export type TeamMemberCreate = z.infer<typeof TeamMemberCreateSchema>;
export type TeamMemberResponse = z.infer<typeof TeamMemberResponseSchema>;
export type TeamWithMembers = z.infer<typeof TeamWithMembersSchema>;
