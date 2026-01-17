import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { TeamCreate, TeamUpdate, TeamMemberCreate } from "../schemas";

export const teamsApi = {
  list: () => apiClient.get(API_ENDPOINTS.TEAMS),

  get: (id: number) => apiClient.get(API_ENDPOINTS.TEAM_BY_ID(id)),

  create: (data: TeamCreate) => apiClient.post(API_ENDPOINTS.TEAMS, data),

  update: (id: number, data: TeamUpdate) => apiClient.put(API_ENDPOINTS.TEAM_BY_ID(id), data),

  delete: (id: number) => apiClient.delete(API_ENDPOINTS.TEAM_BY_ID(id)),

  getMembers: (teamId: number) => apiClient.get(API_ENDPOINTS.TEAM_MEMBERS(teamId)),

  addMember: (teamId: number, data: TeamMemberCreate) =>
    apiClient.post(API_ENDPOINTS.TEAM_MEMBERS(teamId), data),

  removeMember: (teamId: number, userId: number) =>
    apiClient.delete(API_ENDPOINTS.TEAM_MEMBER(teamId, userId)),
};
