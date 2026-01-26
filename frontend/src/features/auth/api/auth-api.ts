import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { LoginRequest } from "../schemas";

export const authApi = {
  login: (data: LoginRequest) => apiClient.post(API_ENDPOINTS.LOGIN, data),

  githubLogin: () => apiClient.get(API_ENDPOINTS.GITHUB_LOGIN),

  githubCallback: (code: string, state?: string) =>
    apiClient.get(API_ENDPOINTS.GITHUB_CALLBACK, { params: { code, state } }),

  logout: () => apiClient.post(API_ENDPOINTS.LOGOUT),

  me: () => apiClient.get(API_ENDPOINTS.ME),
};
