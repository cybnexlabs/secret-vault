import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { TeamCreate, TeamUpdate, TeamMemberCreate } from "../schemas";
import { TeamWithMembersSchema, TeamStatsSchema } from "../schemas";

export const teamsApi = {
  list: () => apiClient.get(API_ENDPOINTS.TEAMS),

  get: async (id: number) => {
    const response = await apiClient.get(API_ENDPOINTS.TEAM_BY_ID(id));
    return TeamWithMembersSchema.parse(response.data);
  },

  getStats: async (teamId: number) => {
    const response = await apiClient.get(API_ENDPOINTS.TEAM_STATS(teamId));
    return TeamStatsSchema.parse(response.data);
  },

  create: (data: TeamCreate) => apiClient.post(API_ENDPOINTS.TEAMS, data),

  update: (id: number, data: TeamUpdate) => apiClient.put(API_ENDPOINTS.TEAM_BY_ID(id), data),

  delete: (id: number) => apiClient.delete(API_ENDPOINTS.TEAM_BY_ID(id)),

  getMembers: (teamId: number) => apiClient.get(API_ENDPOINTS.TEAM_MEMBERS(teamId)),

  addMember: (teamId: number, data: TeamMemberCreate) =>
    apiClient.post(API_ENDPOINTS.TEAM_MEMBERS(teamId), data),

  removeMember: (teamId: number, userId: number) =>
    apiClient.delete(API_ENDPOINTS.TEAM_MEMBER(teamId, userId)),

  updateMember: (teamId: number, userId: number, role: string) =>
    apiClient.put(API_ENDPOINTS.TEAM_MEMBER(teamId, userId), { role }),
};
