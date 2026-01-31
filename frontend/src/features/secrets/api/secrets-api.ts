import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { SecretListResponseSchema, SecretStatsSchema } from "../schemas";
import type { SecretCreate, SecretUpdate } from "../schemas";

export const secretsApi = {
  list: async (params: {
    team_id: number;
    skip?: number;
    limit?: number;
    search?: string;
    key_type?: string;
    status?: string;
    sort_by?: string;
    sort_order?: string;
  }) => {
    const response = await apiClient.get(API_ENDPOINTS.SECRETS, { params });
    return SecretListResponseSchema.parse(response.data);
  },

  getStats: async (teamId: number) => {
    const response = await apiClient.get(API_ENDPOINTS.SECRET_STATS, {
      params: { team_id: teamId },
    });
    return SecretStatsSchema.parse(response.data);
  },

  get: (id: number) => apiClient.get(API_ENDPOINTS.SECRET_BY_ID(id)),

  create: (data: SecretCreate) => apiClient.post(API_ENDPOINTS.SECRETS, data),

  update: (id: number, data: SecretUpdate) => apiClient.put(API_ENDPOINTS.SECRET_BY_ID(id), data),

  delete: (id: number) => apiClient.delete(API_ENDPOINTS.SECRET_BY_ID(id)),

  rotate: (id: number, newValue: string) =>
    apiClient.post(API_ENDPOINTS.SECRET_ROTATE(id), { new_value: newValue }),

  generateRandom: (length?: number, charset?: string) =>
    apiClient.get(API_ENDPOINTS.SECRET_GENERATE_RANDOM, {
      params: { ...(length && { length }), ...(charset && { charset }) },
    }),

  // Version management
  getVersions: (id: number, limit?: number) =>
    apiClient.get(API_ENDPOINTS.SECRET_VERSIONS(id), { params: { limit } }),

  rollback: (id: number, version: number, reason?: string) =>
    apiClient.post(API_ENDPOINTS.SECRET_ROLLBACK(id), { version, reason }),

  // Secret logs
  getLogs: (params: {
    team_id: number;
    secret_id?: number;
    action?: string;
    user_id?: number;
    start_date?: string;
    end_date?: string;
    skip?: number;
    limit?: number;
  }) => apiClient.get(API_ENDPOINTS.SECRET_LOGS, { params }),

  exportLogs: (params: {
    team_id: number;
    format?: "json" | "csv" | "siem";
    secret_id?: number;
    action?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
  }) => apiClient.get(API_ENDPOINTS.SECRET_LOGS_EXPORT, { params }),

  verifyHashChain: (teamId: number) =>
    apiClient.get(API_ENDPOINTS.SECRET_LOGS_VERIFY_CHAIN, { params: { team_id: teamId } }),
};
