import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { SecretCreate, SecretUpdate } from "../schemas";

export const secretsApi = {
  list: (teamId: number) => apiClient.get(API_ENDPOINTS.SECRETS, { params: { team_id: teamId } }),

  get: (id: number) => apiClient.get(API_ENDPOINTS.SECRET_BY_ID(id)),

  decrypt: (id: number) => apiClient.get(API_ENDPOINTS.SECRET_DECRYPT(id)),

  create: (data: SecretCreate) => apiClient.post(API_ENDPOINTS.SECRETS, data),

  update: (id: number, data: SecretUpdate) => apiClient.put(API_ENDPOINTS.SECRET_BY_ID(id), data),

  delete: (id: number) => apiClient.delete(API_ENDPOINTS.SECRET_BY_ID(id)),

  rotate: (id: number, newValue: string) =>
    apiClient.post(API_ENDPOINTS.SECRET_ROTATE(id), { new_value: newValue }),
};
