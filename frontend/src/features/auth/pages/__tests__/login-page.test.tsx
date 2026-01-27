import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";
import { LoginPage } from "../login-page";
import { useLogin, useMe } from "@/features/auth/hooks/use-auth";
import { toast } from "sonner";
import type { LoginRequest, LoginResponse } from "@/features/auth/schemas/auth";

// Mock dependencies
jest.mock("@/features/auth/hooks/use-auth");
jest.mock("sonner");

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const mockUseLogin = useLogin as jest.MockedFunction<typeof useLogin>;
const mockUseMe = useMe as jest.MockedFunction<typeof useMe>;
const mockToast = toast as jest.Mocked<typeof toast>;

type LoginMutation = UseMutationResult<AxiosResponse<LoginResponse>, Error, LoginRequest, unknown>;
type MeQuery = UseQueryResult<AxiosResponse, Error>;

// Helper to create a mock login mutation result
const createMockLoginMutation = (overrides: Partial<LoginMutation> = {}): LoginMutation => {
  const baseResult: Partial<LoginMutation> = {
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
  } as LoginMutation;
};

// Helper to create a mock useMe query result
const createMockMeQuery = (overrides: Partial<MeQuery> = {}): MeQuery => {
  const baseResult: Partial<MeQuery> = {
    data: undefined,
    error: null,
    isLoading: false,
    isError: false,
    isSuccess: false,
    refetch: jest.fn(),
    status: "pending",
  };

  return {
    ...baseResult,
    ...overrides,
  } as MeQuery;
};

// Helper to render component with providers
const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{component}</BrowserRouter>
    </QueryClientProvider>
  );
};

describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseMe.mockReturnValue(createMockMeQuery());
  });

  describe("Page rendering", () => {
    it("renders the login form", () => {
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      expect(screen.getByText("Sign in to your account")).toBeInTheDocument();
      expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /^sign in$/i })).toBeInTheDocument();
    });

    it("renders GitHub login button", () => {
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      expect(screen.getByRole("button", { name: /sign in with github/i })).toBeInTheDocument();
    });

    it("renders forgot password link", () => {
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      expect(screen.getByText(/forgot password\?/i)).toBeInTheDocument();
    });

    it("renders signup link", () => {
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      expect(screen.getByText(/don't have an account\?/i)).toBeInTheDocument();
      expect(screen.getByText(/sign up/i)).toBeInTheDocument();
    });
  });

  describe("Form validation", () => {
    it("validates email field - shows error for invalid email", async () => {
      const user = userEvent.setup();
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const submitButton = screen.getByRole("button", { name: /^sign in$/i });

      await user.type(emailInput, "invalid-email");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
      });
    });

    it("validates email field - shows error for empty email", async () => {
      const user = userEvent.setup();
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      const passwordInput = screen.getByLabelText(/^password$/i);
      const submitButton = screen.getByRole("button", { name: /^sign in$/i });

      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
      });
    });

    it("validates password field - shows error for short password", async () => {
      const user = userEvent.setup();
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const submitButton = screen.getByRole("button", { name: /^sign in$/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "pass");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
      });
    });

    it("validates password field - shows error for empty password", async () => {
      const user = userEvent.setup();
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const submitButton = screen.getByRole("button", { name: /^sign in$/i });

      await user.type(emailInput, "test@example.com");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
      });
    });
  });

  describe("Form submission", () => {
    it("submits form with valid credentials", async () => {
      const user = userEvent.setup();
      const mutateMock = jest.fn((_variables, options) => {
        options?.onSuccess?.(
          {
            data: {
              access_token: "token",
              token_type: "bearer",
              user: { id: 1, email: "test@example.com", is_active: true },
            },
          } as AxiosResponse<LoginResponse>,
          _variables,
          undefined
        );
      });
      const refetchMock = jest.fn();

      mockUseLogin.mockReturnValue(
        createMockLoginMutation({ mutate: mutateMock as LoginMutation["mutate"] })
      );
      mockUseMe.mockReturnValue(createMockMeQuery({ refetch: refetchMock }));

      renderWithProviders(<LoginPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const submitButton = screen.getByRole("button", { name: /^sign in$/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mutateMock).toHaveBeenCalledWith(
          { email: "test@example.com", password: "Password123" },
          expect.any(Object)
        );
      });
    });

    it("shows success toast and navigates to dashboard on successful login", async () => {
      const user = userEvent.setup();
      const mutateMock = jest.fn((_variables, options) => {
        options?.onSuccess?.(
          {
            data: {
              access_token: "token",
              token_type: "bearer",
              user: { id: 1, email: "test@example.com", is_active: true },
            },
          } as AxiosResponse<LoginResponse>,
          _variables,
          undefined
        );
      });
      const refetchMock = jest.fn();

      mockToast.success = jest.fn();

      mockUseLogin.mockReturnValue(
        createMockLoginMutation({ mutate: mutateMock as LoginMutation["mutate"] })
      );
      mockUseMe.mockReturnValue(createMockMeQuery({ refetch: refetchMock }));

      renderWithProviders(<LoginPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const submitButton = screen.getByRole("button", { name: /^sign in$/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockToast.success).toHaveBeenCalledWith("Successfully logged in!");
        expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
      });
    });

    it("shows error toast on failed login", async () => {
      const user = userEvent.setup();
      const errorMessage = "Invalid credentials";
      const mutateMock = jest.fn((_variables, options) => {
        options?.onError?.(new Error(errorMessage), _variables, undefined);
      });

      mockToast.error = jest.fn();

      mockUseLogin.mockReturnValue(
        createMockLoginMutation({ mutate: mutateMock as LoginMutation["mutate"] })
      );

      renderWithProviders(<LoginPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const submitButton = screen.getByRole("button", { name: /^sign in$/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "WrongPassword123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockToast.error).toHaveBeenCalled();
      });
    });

    it("disables submit button during submission", () => {
      mockUseLogin.mockReturnValue(
        createMockLoginMutation({
          isPending: true,
          isIdle: false,
          status: "pending",
          submittedAt: Date.now(),
        })
      );

      renderWithProviders(<LoginPage />);

      const submitButton = screen.getByRole("button", { name: /^sign in$/i });

      expect(submitButton).toBeDisabled();
    });

    it("shows loading spinner during submission", () => {
      mockUseLogin.mockReturnValue(
        createMockLoginMutation({
          isPending: true,
          isIdle: false,
          status: "pending",
          submittedAt: Date.now(),
        })
      );

      renderWithProviders(<LoginPage />);

      const loadingSpinner = screen
        .getByRole("button", { name: /^sign in$/i })
        .querySelector("svg");

      expect(loadingSpinner).toHaveClass("animate-spin");
    });
  });

  describe("User interactions", () => {
    it("allows user to type in email field", async () => {
      const user = userEvent.setup();
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      const emailInput = screen.getByLabelText(/^email$/i) as HTMLInputElement;

      await user.type(emailInput, "user@example.com");

      expect(emailInput.value).toBe("user@example.com");
    });

    it("allows user to type in password field", async () => {
      const user = userEvent.setup();
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      const passwordInput = screen.getByLabelText(/^password$/i) as HTMLInputElement;

      await user.type(passwordInput, "MyPassword123");

      expect(passwordInput.value).toBe("MyPassword123");
    });

    it("navigates to forgot password page when link is clicked", async () => {
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      const forgotPasswordLink = screen.getByText(/forgot password\?/i);

      expect(forgotPasswordLink).toHaveAttribute("href", "/forgot-password");
    });

    it("navigates to signup page when link is clicked", async () => {
      mockUseLogin.mockReturnValue(createMockLoginMutation());

      renderWithProviders(<LoginPage />);

      const signupLink = screen.getByText(/sign up/i);

      expect(signupLink).toHaveAttribute("href", "/signup");
    });
  });
});
