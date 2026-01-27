import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import type { UseMutationResult } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";
import { ForgotPasswordPage } from "../forgot-password-page";
import { useForgotPassword } from "@/features/auth/hooks/use-auth";
import { toast } from "sonner";
import type { ForgotPasswordRequest } from "@/features/auth/schemas";

// Mock dependencies
jest.mock("@/features/auth/hooks/use-auth");
jest.mock("sonner");
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));

const mockUseForgotPassword = useForgotPassword as jest.MockedFunction<typeof useForgotPassword>;
const mockToast = toast as jest.Mocked<typeof toast>;

type ForgotPasswordMutation = UseMutationResult<
  AxiosResponse,
  Error,
  ForgotPasswordRequest,
  unknown
>;

// Helper to create a mock mutation result
const createMockMutation = (
  overrides: Partial<ForgotPasswordMutation> = {}
): ForgotPasswordMutation => {
  const baseResult: Partial<ForgotPasswordMutation> = {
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
  } as ForgotPasswordMutation;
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

describe("ForgotPasswordPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the forgot password form", () => {
    mockUseForgotPassword.mockReturnValue(createMockMutation());

    renderWithProviders(<ForgotPasswordPage />);

    expect(screen.getByText("Forgot your password?")).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /send reset link/i })).toBeInTheDocument();
  });

  it("validates email field - shows error for invalid email", async () => {
    const user = userEvent.setup();
    mockUseForgotPassword.mockReturnValue(createMockMutation());

    renderWithProviders(<ForgotPasswordPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const submitButton = screen.getByRole("button", { name: /send reset link/i });

    // Type invalid email and blur (trigger validation)
    await user.type(emailInput, "invalid-email");
    await user.click(submitButton);

    // Wait for validation error to appear
    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
    });
  });

  it("validates email field - shows error for empty email", async () => {
    const user = userEvent.setup();
    mockUseForgotPassword.mockReturnValue(createMockMutation());

    renderWithProviders(<ForgotPasswordPage />);

    const submitButton = screen.getByRole("button", { name: /send reset link/i });

    // Click submit without entering email
    await user.click(submitButton);

    // Wait for validation error to appear
    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
    });
  });

  it("submits form with valid email", async () => {
    const user = userEvent.setup();
    const mutateMock = jest.fn((variables, options) => {
      options?.onSuccess?.(undefined, variables, undefined);
    });

    mockUseForgotPassword.mockReturnValue(
      createMockMutation({ mutate: mutateMock as ForgotPasswordMutation["mutate"] })
    );

    renderWithProviders(<ForgotPasswordPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const submitButton = screen.getByRole("button", { name: /send reset link/i });

    // Fill in valid email
    await user.type(emailInput, "test@example.com");
    await user.click(submitButton);

    // Wait for form submission
    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledWith({ email: "test@example.com" }, expect.any(Object));
    });
  });

  it("shows success message after email is sent", async () => {
    const user = userEvent.setup();
    const mutateMock = jest.fn((variables, options) => {
      options?.onSuccess?.(undefined, variables, undefined);
    });

    mockUseForgotPassword.mockReturnValue(
      createMockMutation({ mutate: mutateMock as ForgotPasswordMutation["mutate"] })
    );

    renderWithProviders(<ForgotPasswordPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const submitButton = screen.getByRole("button", { name: /send reset link/i });

    await user.type(emailInput, "test@example.com");
    await user.click(submitButton);

    // Wait for success message
    await waitFor(() => {
      expect(screen.getByText(/check your email for reset instructions/i)).toBeInTheDocument();
      expect(screen.getByText(/test@example.com/i)).toBeInTheDocument();
    });
  });

  it("shows loading state during submission", () => {
    mockUseForgotPassword.mockReturnValue(
      createMockMutation({
        isPending: true,
        isIdle: false,
        status: "pending",
        submittedAt: Date.now(),
      })
    );

    renderWithProviders(<ForgotPasswordPage />);

    const submitButton = screen.getByRole("button", { name: /send reset link/i });

    expect(submitButton).toBeDisabled();
  });

  it("handles API error with toast notification", async () => {
    const user = userEvent.setup();
    const errorMessage = "User not found";
    const mutateMock = jest.fn((variables, options) => {
      options?.onError?.(new Error(errorMessage), variables, undefined);
    });

    mockUseForgotPassword.mockReturnValue(
      createMockMutation({ mutate: mutateMock as ForgotPasswordMutation["mutate"] })
    );

    mockToast.error = jest.fn();

    renderWithProviders(<ForgotPasswordPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const submitButton = screen.getByRole("button", { name: /send reset link/i });

    await user.type(emailInput, "test@example.com");
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockToast.error).toHaveBeenCalled();
    });
  });

  it("navigates back to login when back button is clicked", async () => {
    const user = userEvent.setup();
    const mockNavigate = jest.fn();

    jest.requireMock("react-router-dom").useNavigate.mockReturnValue(mockNavigate);
    mockUseForgotPassword.mockReturnValue(createMockMutation());

    renderWithProviders(<ForgotPasswordPage />);

    const backButton = screen.getByRole("button", { name: /back to login/i });
    await user.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("allows user to type in email field", async () => {
    const user = userEvent.setup();
    mockUseForgotPassword.mockReturnValue(createMockMutation());

    renderWithProviders(<ForgotPasswordPage />);

    const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;

    await user.type(emailInput, "user@example.com");

    expect(emailInput.value).toBe("user@example.com");
  });
});
