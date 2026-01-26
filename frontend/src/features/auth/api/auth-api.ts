import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type {
  RegisterRequest,
  LoginRequest,
  RefreshRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from "../schemas";

export const authApi = {
  register: (data: RegisterRequest) => apiClient.post(API_ENDPOINTS.REGISTER, data),

  login: (data: LoginRequest) => apiClient.post(API_ENDPOINTS.LOGIN, data),

  refresh: (data: RefreshRequest) => apiClient.post(API_ENDPOINTS.REFRESH, data),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient.post(API_ENDPOINTS.FORGOT_PASSWORD, data),

  resetPassword: (data: ResetPasswordRequest) => apiClient.post(API_ENDPOINTS.RESET_PASSWORD, data),

  githubLogin: () => apiClient.get(API_ENDPOINTS.GITHUB_LOGIN),

  githubCallback: (code: string, state?: string) =>
    apiClient.get(API_ENDPOINTS.GITHUB_CALLBACK, { params: { code, state } }),

  logout: () => apiClient.post(API_ENDPOINTS.LOGOUT),

  me: () => apiClient.get(API_ENDPOINTS.ME),
};
