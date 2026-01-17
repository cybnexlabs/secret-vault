import { useMutation, useQuery } from "@tanstack/react-query";
import { authApi } from "../api/auth_api";
import { authStore } from "../stores/auth_store";
import type { LoginRequest } from "../schemas";

export function useLogin() {
  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (response) => {
      const { access_token } = response.data;
      authStore.getState().setToken(access_token);
    },
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      authStore.getState().logout();
    },
  });
}

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => authApi.me(),
    enabled: authStore.getState().isAuthenticated,
  });
}

export function useGitHubLogin() {
  return useMutation({
    mutationFn: () => authApi.githubLogin(),
  });
}

export function useGitHubCallback() {
  return useMutation({
    mutationFn: ({ code, state }: { code: string; state?: string }) =>
      authApi.githubCallback(code, state),
    onSuccess: (response) => {
      const { access_token } = response.data;
      authStore.getState().setToken(access_token);
    },
  });
}
