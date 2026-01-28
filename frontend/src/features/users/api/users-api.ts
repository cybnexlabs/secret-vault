import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type {
  UserDetailResponse,
  UserProfileUpdate,
  PasswordChangeRequest,
  AccountDeleteRequest,
} from "../schemas/user-profile";

export const usersApi = {
  getCurrentUser: () => apiClient.get<UserDetailResponse>(API_ENDPOINTS.USERS_ME),

  updateProfile: (data: UserProfileUpdate) =>
    apiClient.put<UserDetailResponse>(API_ENDPOINTS.USERS_ME, data),

  changePassword: (data: PasswordChangeRequest) =>
    apiClient.put(API_ENDPOINTS.USERS_ME_PASSWORD, data),

  deleteAccount: (data: AccountDeleteRequest) => apiClient.delete(API_ENDPOINTS.USERS_ME, { data }),

  checkUsernameAvailability: (username: string) =>
    apiClient.get<{ available: boolean }>(`${API_ENDPOINTS.USERS_ME}/username/check`, {
      params: { username },
    }),
};
