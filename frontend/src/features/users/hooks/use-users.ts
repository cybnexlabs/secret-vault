import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "../api/users-api";
import type {
  UserProfileUpdate,
  PasswordChangeRequest,
  AccountDeleteRequest,
} from "../schemas/user-profile";
import { authStore } from "@/features/auth/stores/auth-store";

export function useCurrentUser() {
  return useQuery({
    queryKey: ["users", "me"],
    queryFn: async () => {
      const response = await usersApi.getCurrentUser();
      return response.data;
    },
    enabled: authStore.getState().isAuthenticated,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UserProfileUpdate) => usersApi.updateProfile(data),
    onSuccess: () => {
      // Invalidate and refetch user data
      queryClient.invalidateQueries({ queryKey: ["users", "me"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PasswordChangeRequest) => usersApi.changePassword(data),
    onSuccess: () => {
      // After password change, tokens are revoked, so log the user out
      authStore.getState().logout();
      queryClient.clear();
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AccountDeleteRequest) => usersApi.deleteAccount(data),
    onSuccess: () => {
      // After account deletion, log the user out
      authStore.getState().logout();
      queryClient.clear();
    },
  });
}
