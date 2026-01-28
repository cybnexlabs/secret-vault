import { useMutation, useQuery } from "@tanstack/react-query";
import { authApi } from "../api/auth-api";
import type {
  LoginRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  SignupFormValues,
} from "../schemas";
import { authStore } from "../stores/auth-store";

export function useRegister() {
  return useMutation({
    mutationFn: (data: SignupFormValues) => {
      const { email, password } = data;
      return authApi.register({ email, password });
    },
    onSuccess: (response) => {
      const { access_token } = response.data;
      authStore.getState().setToken(access_token);
    },
  });
}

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
    queryFn: async () => {
      const response = await authApi.me();
      authStore.getState().setUser(response.data);
      return response;
    },
    enabled: authStore.getState().isAuthenticated,
  });
}

export function useGitHubOAuth() {
  return useMutation({
    mutationFn: ({ code, state }: { code: string; state?: string }) =>
      authApi.githubOAuth(code, state),
    onSuccess: (response) => {
      const { access_token } = response.data;
      authStore.getState().setToken(access_token);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) => authApi.forgotPassword(data),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (data: ResetPasswordRequest) => authApi.resetPassword(data),
  });
}
