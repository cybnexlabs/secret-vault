import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";
import { MemoryRouter } from "react-router-dom";
import { ChangePasswordPage } from "../change-password-page";
import { useResetPassword } from "@/features/auth/hooks/use-auth";
import { toast } from "sonner";
import type { ResetPasswordRequest } from "@/features/auth/schemas";

// Mock dependencies
jest.mock("@/features/auth/hooks/use-auth");
jest.mock("sonner");

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const mockUseResetPassword = useResetPassword as jest.MockedFunction<typeof useResetPassword>;
const mockToast = toast as jest.Mocked<typeof toast>;

type ResetPasswordMutation = UseMutationResult<AxiosResponse, Error, ResetPasswordRequest, unknown>;

// Helper to create a mock mutation result
const createMockMutation = (
  overrides: Partial<ResetPasswordMutation> = {}
): ResetPasswordMutation => {
  const baseResult: Partial<ResetPasswordMutation> = {
    mutate: jest.fn(),
    mutateAsync: jest.fn(),
    reset: jest.fn(),
    isPending: false,
    isIdle: true,
    isSuccess: false,
    isError: false,
    isPaused: false,
    data: undefined,
    error: null,
    failureCount: 0,
    failureReason: null,
    status: "idle",
    submittedAt: 0,
    variables: undefined,
    context: undefined,
  };

  return {
    ...baseResult,
    ...overrides,
  } as ResetPasswordMutation;
};

// Helper to render component with providers
const renderWithProviders = (component: React.ReactElement, initialRoute = "/change-password") => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>{component}</MemoryRouter>
    </QueryClientProvider>
  );
};

describe("ChangePasswordPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Token validation", () => {
    it("shows error for invalid token in URL", () => {
      mockUseResetPassword.mockReturnValue(createMockMutation());

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=12345");

      expect(screen.getByText("Invalid Reset Link")).toBeInTheDocument();
      expect(
        screen.getByText("The password reset link is invalid or has expired.")
      ).toBeInTheDocument();
    });

    it("shows form for valid 6-character token", () => {
      mockUseResetPassword.mockReturnValue(createMockMutation());

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=123456");

      expect(screen.getByText("Change your password")).toBeInTheDocument();
      expect(screen.getByLabelText(/^new password$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^confirm new password$/i)).toBeInTheDocument();
    });

    it("shows token input field when no token in URL", () => {
      mockUseResetPassword.mockReturnValue(createMockMutation());

      renderWithProviders(<ChangePasswordPage />, "/change-password");

      expect(screen.getByLabelText(/reset token/i)).toBeInTheDocument();
    });
  });

  describe("Form validation", () => {
    it("validates password strength - too short", async () => {
      const user = userEvent.setup();
      mockUseResetPassword.mockReturnValue(createMockMutation());

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=123456");

      const newPasswordInput = screen.getByLabelText(/^new password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm new password$/i);
      const submitButton = screen.getByRole("button", { name: /change password/i });

      await user.type(newPasswordInput, "Pass1");
      await user.type(confirmPasswordInput, "Pass1");
      await user.click(submitButton);

      await waitFor(() => {
        const errorMessages = screen.getAllByText(/password must be at least 8 characters/i);
        expect(errorMessages.length).toBeGreaterThan(0);
      });
    });

    it("validates password strength - missing character classes", async () => {
      const user = userEvent.setup();
      mockUseResetPassword.mockReturnValue(createMockMutation());

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=123456");

      const newPasswordInput = screen.getByLabelText(/^new password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm new password$/i);
      const submitButton = screen.getByRole("button", { name: /change password/i });

      await user.type(newPasswordInput, "password123");
      await user.type(confirmPasswordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/password must contain characters from at least 3/i)
        ).toBeInTheDocument();
      });
    });

    it("validates passwords match", async () => {
      const user = userEvent.setup();
      mockUseResetPassword.mockReturnValue(createMockMutation());

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=123456");

      const newPasswordInput = screen.getByLabelText(/^new password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm new password$/i);
      const submitButton = screen.getByRole("button", { name: /change password/i });

      await user.type(newPasswordInput, "Password123");
      await user.type(confirmPasswordInput, "DifferentPass123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
      });
    });
  });

  describe("Form submission", () => {
    it("submits form with valid data", async () => {
      const user = userEvent.setup();
      const mutateMock = jest.fn((_variables, options) => {
        options?.onSuccess?.(undefined as unknown as AxiosResponse, _variables, undefined);
      });

      mockUseResetPassword.mockReturnValue(
        createMockMutation({ mutate: mutateMock as ResetPasswordMutation["mutate"] })
      );

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=123456");

      const newPasswordInput = screen.getByLabelText(/^new password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm new password$/i);
      const submitButton = screen.getByRole("button", { name: /change password/i });

      await user.type(newPasswordInput, "NewPassword123");
      await user.type(confirmPasswordInput, "NewPassword123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mutateMock).toHaveBeenCalledWith(
          { token: "123456", new_password: "NewPassword123" },
          expect.any(Object)
        );
      });
    });

    it("shows success toast and navigates on successful submission", async () => {
      const user = userEvent.setup();
      const mutateMock = jest.fn((_variables, options) => {
        options?.onSuccess?.(undefined as unknown as AxiosResponse, _variables, undefined);
      });

      mockToast.success = jest.fn();

      mockUseResetPassword.mockReturnValue(
        createMockMutation({ mutate: mutateMock as ResetPasswordMutation["mutate"] })
      );

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=123456");

      const newPasswordInput = screen.getByLabelText(/^new password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm new password$/i);
      const submitButton = screen.getByRole("button", { name: /change password/i });

      await user.type(newPasswordInput, "NewPassword123");
      await user.type(confirmPasswordInput, "NewPassword123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockToast.success).toHaveBeenCalledWith(
          expect.stringContaining("Password changed successfully")
        );
        expect(mockNavigate).toHaveBeenCalledWith("/login");
      });
    });

    it("shows error toast on failed submission", async () => {
      const user = userEvent.setup();
      const errorMessage = "Invalid or expired token";
      const mutateMock = jest.fn((_variables, options) => {
        options?.onError?.(new Error(errorMessage), _variables, undefined);
      });

      mockToast.error = jest.fn();

      mockUseResetPassword.mockReturnValue(
        createMockMutation({ mutate: mutateMock as ResetPasswordMutation["mutate"] })
      );

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=123456");

      const newPasswordInput = screen.getByLabelText(/^new password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm new password$/i);
      const submitButton = screen.getByRole("button", { name: /change password/i });

      await user.type(newPasswordInput, "NewPassword123");
      await user.type(confirmPasswordInput, "NewPassword123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockToast.error).toHaveBeenCalled();
      });
    });

    it("disables submit button during submission", () => {
      mockUseResetPassword.mockReturnValue(
        createMockMutation({
          isPending: true,
          isIdle: false,
          status: "pending",
          submittedAt: Date.now(),
        })
      );

      renderWithProviders(<ChangePasswordPage />, "/change-password?token=123456");

      const submitButton = screen.getByRole("button", { name: /change password/i });

      expect(submitButton).toBeDisabled();
    });
  });

  describe("Manual token entry", () => {
    it("allows manual token entry when not in URL", async () => {
      const user = userEvent.setup();
      const mutateMock = jest.fn((_variables, options) => {
        options?.onSuccess?.(undefined as unknown as AxiosResponse, _variables, undefined);
      });

      mockUseResetPassword.mockReturnValue(
        createMockMutation({ mutate: mutateMock as ResetPasswordMutation["mutate"] })
      );

      renderWithProviders(<ChangePasswordPage />, "/change-password");

      const tokenInput = screen.getByLabelText(/reset token/i);
      const newPasswordInput = screen.getByLabelText(/^new password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm new password$/i);
      const submitButton = screen.getByRole("button", { name: /change password/i });

      await user.type(tokenInput, "987654");
      await user.type(newPasswordInput, "NewPassword123");
      await user.type(confirmPasswordInput, "NewPassword123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mutateMock).toHaveBeenCalledWith(
          { token: "987654", new_password: "NewPassword123" },
          expect.any(Object)
        );
      });
    });

    it("enforces 6-character limit on token input", async () => {
      const user = userEvent.setup();
      mockUseResetPassword.mockReturnValue(createMockMutation());

      renderWithProviders(<ChangePasswordPage />, "/change-password");

      const tokenInput = screen.getByLabelText(/reset token/i) as HTMLInputElement;

      await user.type(tokenInput, "1234567890");

      expect(tokenInput.value).toBe("123456");
    });
  });
});
