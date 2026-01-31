import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode, JSX } from "react";
import {
  useRegister,
  useLogin,
  useLogout,
  useMe,
  useGitHubOAuth,
  useForgotPassword,
  useResetPassword,
} from "../use-auth";
import { authApi } from "../../api/auth-api";
import { authStore } from "../../stores/auth-store";

// Mock dependencies
jest.mock("../../api/auth-api");
jest.mock("../../stores/auth-store");

describe("Auth Hooks", () => {
  let queryClient: QueryClient;
  let wrapper: ({ children }: { children: ReactNode }) => JSX.Element;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    // Mock authStore
    (authStore.getState as jest.Mock).mockReturnValue({
      setToken: jest.fn(),
      setUser: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: true,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("useRegister", () => {
    it("should register a new user and set token", async () => {
      const mockResponse = {
        data: {
          access_token: "test-token",
          user: { id: 1, email: "test@example.com" },
        },
      };

      (authApi.register as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useRegister(), { wrapper });

      const registerData = {
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
      };

      result.current.mutate(registerData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authApi.register).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });

      expect(authStore.getState().setToken).toHaveBeenCalledWith("test-token");
    });

    it("should handle registration failure", async () => {
      const mockError = new Error("Registration failed");
      (authApi.register as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useRegister(), { wrapper });

      result.current.mutate({
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(mockError);
    });
  });

  describe("useLogin", () => {
    it("should login user and set token", async () => {
      const mockResponse = {
        data: {
          access_token: "login-token",
          user: { id: 1, email: "test@example.com" },
        },
      };

      (authApi.login as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useLogin(), { wrapper });

      const loginData = {
        email: "test@example.com",
        password: "password123",
      };

      result.current.mutate(loginData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authApi.login).toHaveBeenCalledWith(loginData);
      expect(authStore.getState().setToken).toHaveBeenCalledWith("login-token");
    });

    it("should handle login failure", async () => {
      const mockError = new Error("Invalid credentials");
      (authApi.login as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useLogin(), { wrapper });

      result.current.mutate({
        email: "test@example.com",
        password: "wrong-password",
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(mockError);
    });
  });

  describe("useLogout", () => {
    it("should logout user and clear auth state", async () => {
      const mockResponse = { data: { message: "Logged out successfully" } };
      (authApi.logout as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useLogout(), { wrapper });

      result.current.mutate();

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authApi.logout).toHaveBeenCalled();
      expect(authStore.getState().logout).toHaveBeenCalled();
    });

    it("should handle logout failure", async () => {
      const mockError = new Error("Logout failed");
      (authApi.logout as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useLogout(), { wrapper });

      result.current.mutate();

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(mockError);
    });
  });

  describe("useMe", () => {
    it("should fetch current user and set in store", async () => {
      const mockUser = {
        data: {
          id: 1,
          email: "test@example.com",
          created_at: "2024-01-01",
          updated_at: "2024-01-01",
        },
      };

      (authApi.me as jest.Mock).mockResolvedValue(mockUser);

      const { result } = renderHook(() => useMe(), { wrapper });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authApi.me).toHaveBeenCalled();
      expect(authStore.getState().setUser).toHaveBeenCalledWith(mockUser.data);
    });

    it("should not fetch when user is not authenticated", () => {
      (authStore.getState as jest.Mock).mockReturnValue({
        setToken: jest.fn(),
        setUser: jest.fn(),
        logout: jest.fn(),
        isAuthenticated: false,
      });

      const { result } = renderHook(() => useMe(), { wrapper });

      expect(result.current.fetchStatus).toBe("idle");
      expect(authApi.me).not.toHaveBeenCalled();
    });

    it("should handle fetch user failure", async () => {
      const mockError = new Error("Unauthorized");
      (authApi.me as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useMe(), { wrapper });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(mockError);
    });
  });

  describe("useGitHubOAuth", () => {
    it("should authenticate with GitHub and set token", async () => {
      const mockResponse = {
        data: {
          access_token: "github-oauth-token",
          user: { id: 1, email: "github@example.com" },
        },
      };

      (authApi.githubOAuth as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useGitHubOAuth(), { wrapper });

      result.current.mutate({ code: "github-code", state: "random-state" });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authApi.githubOAuth).toHaveBeenCalledWith("github-code", "random-state");
      expect(authStore.getState().setToken).toHaveBeenCalledWith("github-oauth-token");
    });

    it("should handle GitHub OAuth without state parameter", async () => {
      const mockResponse = {
        data: {
          access_token: "github-oauth-token",
          user: { id: 1, email: "github@example.com" },
        },
      };

      (authApi.githubOAuth as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useGitHubOAuth(), { wrapper });

      result.current.mutate({ code: "github-code" });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authApi.githubOAuth).toHaveBeenCalledWith("github-code", undefined);
    });

    it("should handle GitHub OAuth failure", async () => {
      const mockError = new Error("OAuth failed");
      (authApi.githubOAuth as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useGitHubOAuth(), { wrapper });

      result.current.mutate({ code: "invalid-code" });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(mockError);
    });
  });

  describe("useForgotPassword", () => {
    it("should send forgot password request", async () => {
      const mockResponse = { data: { message: "Email sent" } };
      (authApi.forgotPassword as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useForgotPassword(), { wrapper });

      result.current.mutate({ email: "test@example.com" });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authApi.forgotPassword).toHaveBeenCalledWith({ email: "test@example.com" });
    });

    it("should handle forgot password failure", async () => {
      const mockError = new Error("User not found");
      (authApi.forgotPassword as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useForgotPassword(), { wrapper });

      result.current.mutate({ email: "nonexistent@example.com" });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(mockError);
    });
  });

  describe("useResetPassword", () => {
    it("should reset password with token", async () => {
      const mockResponse = { data: { message: "Password reset successfully" } };
      (authApi.resetPassword as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useResetPassword(), { wrapper });

      const resetData = {
        token: "reset-token",
        new_password: "newpassword123",
      };

      result.current.mutate(resetData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authApi.resetPassword).toHaveBeenCalledWith(resetData);
    });

    it("should handle reset password failure", async () => {
      const mockError = new Error("Invalid or expired token");
      (authApi.resetPassword as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useResetPassword(), { wrapper });

      result.current.mutate({
        token: "invalid-token",
        new_password: "newpassword123",
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(mockError);
    });
  });
});
