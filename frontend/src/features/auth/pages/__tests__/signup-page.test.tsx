import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";
import { SignupPage } from "../signup-page";
import { useRegister, useMe } from "@/features/auth/hooks/use-auth";
import { toast } from "sonner";
import type { RegisterResponse, SignupFormValues } from "@/features/auth/schemas/auth";

// Mock dependencies
jest.mock("@/features/auth/hooks/use-auth");
jest.mock("sonner");

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const mockUseRegister = useRegister as jest.MockedFunction<typeof useRegister>;
const mockUseMe = useMe as jest.MockedFunction<typeof useMe>;
const mockToast = toast as jest.Mocked<typeof toast>;

type RegisterMutation = UseMutationResult<
  AxiosResponse<RegisterResponse>,
  Error,
  SignupFormValues,
  unknown
>;
type MeQuery = UseQueryResult<AxiosResponse, Error>;

// Helper to create a mock register mutation result
const createMockRegisterMutation = (
  overrides: Partial<RegisterMutation> = {}
): RegisterMutation => {
  const baseResult: Partial<RegisterMutation> = {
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
  } as RegisterMutation;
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

describe("SignupPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseMe.mockReturnValue(createMockMeQuery());
  });

  describe("Page rendering", () => {
    it("renders the signup form", () => {
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      expect(screen.getByText("Create your account")).toBeInTheDocument();
      expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^confirm password$/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /create account/i })).toBeInTheDocument();
    });

    it("renders GitHub signup button", () => {
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      expect(screen.getByRole("button", { name: /sign up with github/i })).toBeInTheDocument();
    });

    it("renders login link", () => {
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      expect(screen.getByText(/already have an account\?/i)).toBeInTheDocument();
      expect(screen.getByText(/sign in/i)).toBeInTheDocument();
    });
  });

  describe("Form validation", () => {
    it("validates email field - shows error for invalid email", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "invalid-email");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
      });
    });

    it("validates password field - shows error for short password", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "pass");
      await user.type(confirmPasswordInput, "pass");
      await user.click(submitButton);

      await waitFor(() => {
        const errorMessages = screen.getAllByText(/password must be at least 8 characters/i);
        expect(errorMessages.length).toBeGreaterThan(0);
      });
    });

    it("validates password strength - missing character classes", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.type(confirmPasswordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/password must contain all of the following/i)
        ).toBeInTheDocument();
      });
    });

    it("validates passwords match", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123");
      await user.type(confirmPasswordInput, "DifferentPass123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
      });
    });

    it("validates all required fields", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
      });
    });
  });

  describe("Form submission", () => {
    it("submits form with valid data", async () => {
      const user = userEvent.setup();
      const mutateMock = jest.fn((_variables, options) => {
        options?.onSuccess?.(
          {
            data: {
              user_id: 1,
              email: "test@example.com",
              access_token: "token",
              token_type: "bearer",
            },
          } as AxiosResponse<RegisterResponse>,
          _variables,
          undefined
        );
      });
      const refetchMock = jest.fn();

      mockUseRegister.mockReturnValue(
        createMockRegisterMutation({ mutate: mutateMock as RegisterMutation["mutate"] })
      );
      mockUseMe.mockReturnValue(createMockMeQuery({ refetch: refetchMock }));

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123!");
      await user.type(confirmPasswordInput, "Password123!");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mutateMock).toHaveBeenCalledWith(
          { email: "test@example.com", password: "Password123!", confirmPassword: "Password123!" },
          expect.any(Object)
        );
      });
    });

    it("shows success toast and navigates to dashboard on successful signup", async () => {
      const user = userEvent.setup();
      const mutateMock = jest.fn((_variables, options) => {
        options?.onSuccess?.(
          {
            data: {
              user_id: 1,
              email: "test@example.com",
              access_token: "token",
              token_type: "bearer",
            },
          } as AxiosResponse<RegisterResponse>,
          _variables,
          undefined
        );
      });
      const refetchMock = jest.fn();

      mockToast.success = jest.fn();

      mockUseRegister.mockReturnValue(
        createMockRegisterMutation({ mutate: mutateMock as RegisterMutation["mutate"] })
      );
      mockUseMe.mockReturnValue(createMockMeQuery({ refetch: refetchMock }));

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123!");
      await user.type(confirmPasswordInput, "Password123!");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockToast.success).toHaveBeenCalledWith("Account created successfully!");
        expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
      });
    });

    it("shows error toast on failed signup", async () => {
      const user = userEvent.setup();
      const errorMessage = "Email already exists";
      const mutateMock = jest.fn((_variables, options) => {
        options?.onError?.(new Error(errorMessage), _variables, undefined);
      });

      mockToast.error = jest.fn();

      mockUseRegister.mockReturnValue(
        createMockRegisterMutation({ mutate: mutateMock as RegisterMutation["mutate"] })
      );

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "existing@example.com");
      await user.type(passwordInput, "Password123!");
      await user.type(confirmPasswordInput, "Password123!");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockToast.error).toHaveBeenCalled();
      });
    });

    it("disables submit button during submission", () => {
      mockUseRegister.mockReturnValue(
        createMockRegisterMutation({
          isPending: true,
          isIdle: false,
          status: "pending",
          submittedAt: Date.now(),
        })
      );

      renderWithProviders(<SignupPage />);

      const submitButton = screen.getByRole("button", { name: /create account/i });

      expect(submitButton).toBeDisabled();
    });

    it("shows loading spinner during submission", () => {
      mockUseRegister.mockReturnValue(
        createMockRegisterMutation({
          isPending: true,
          isIdle: false,
          status: "pending",
          submittedAt: Date.now(),
        })
      );

      renderWithProviders(<SignupPage />);

      const loadingSpinner = screen
        .getByRole("button", { name: /create account/i })
        .querySelector("svg");

      expect(loadingSpinner).toHaveClass("animate-spin");
    });
  });

  describe("User interactions", () => {
    it("allows user to type in email field", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i) as HTMLInputElement;

      await user.type(emailInput, "user@example.com");

      expect(emailInput.value).toBe("user@example.com");
    });

    it("allows user to type in password field", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const passwordInput = screen.getByLabelText(/^password$/i) as HTMLInputElement;

      await user.type(passwordInput, "MyPassword123");

      expect(passwordInput.value).toBe("MyPassword123");
    });

    it("allows user to type in confirm password field", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i) as HTMLInputElement;

      await user.type(confirmPasswordInput, "MyPassword123");

      expect(confirmPasswordInput.value).toBe("MyPassword123");
    });

    it("navigates to login page when link is clicked", () => {
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const loginLink = screen.getByText(/sign in/i);

      expect(loginLink).toHaveAttribute("href", "/login");
    });
  });

  describe("Password strength requirements", () => {
    it("accepts password with all required character classes", async () => {
      const user = userEvent.setup();
      const mutateMock = jest.fn((_variables, options) => {
        options?.onSuccess?.(
          {
            data: {
              user_id: 1,
              email: "test@example.com",
              access_token: "token",
              token_type: "bearer",
            },
          } as AxiosResponse<RegisterResponse>,
          _variables,
          undefined
        );
      });
      const refetchMock = jest.fn();

      mockUseRegister.mockReturnValue(
        createMockRegisterMutation({ mutate: mutateMock as RegisterMutation["mutate"] })
      );
      mockUseMe.mockReturnValue(createMockMeQuery({ refetch: refetchMock }));

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123!");
      await user.type(confirmPasswordInput, "Password123!");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mutateMock).toHaveBeenCalled();
      });
    });

    it("rejects password missing special character", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123");
      await user.type(confirmPasswordInput, "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/password must contain all of the following/i)
        ).toBeInTheDocument();
      });
    });

    it("rejects password missing number", async () => {
      const user = userEvent.setup();
      mockUseRegister.mockReturnValue(createMockRegisterMutation());

      renderWithProviders(<SignupPage />);

      const emailInput = screen.getByLabelText(/^email$/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
      const submitButton = screen.getByRole("button", { name: /create account/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password!");
      await user.type(confirmPasswordInput, "Password!");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/password must contain all of the following/i)
        ).toBeInTheDocument();
      });
    });
  });
});
