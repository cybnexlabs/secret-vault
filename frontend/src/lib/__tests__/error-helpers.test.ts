import { parseApiError } from "../error-helpers";

// Mock axios module
jest.mock("axios", () => ({
  __esModule: true,
  default: {
    isAxiosError: (error: unknown) =>
      error &&
      typeof error === "object" &&
      error !== null &&
      "isAxiosError" in error &&
      error.isAxiosError === true,
  },
}));

// Create a mock AxiosError class for testing
interface MockAxiosResponse {
  data: Record<string, unknown>;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  config: Record<string, unknown>;
}

class MockAxiosError extends Error {
  isAxiosError = true;
  response?: MockAxiosResponse;
  constructor(message?: string) {
    super(message);
    this.name = "AxiosError";
  }
}

describe("error-helpers", () => {
  describe("parseApiError", () => {
    it("should handle non-axios Error instance", () => {
      const error = new Error("Generic error");
      expect(parseApiError(error)).toBe("Generic error");
    });

    it("should handle unknown error type", () => {
      const error = "string error";
      expect(parseApiError(error)).toBe("An unexpected error occurred");
    });

    it("should handle null error", () => {
      expect(parseApiError(null)).toBe("An unexpected error occurred");
    });

    it("should handle undefined error", () => {
      expect(parseApiError(undefined)).toBe("An unexpected error occurred");
    });

    describe("axios errors", () => {
      it("should extract string detail from response data", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: { detail: "Invalid credentials" },
          status: 400,
          statusText: "Bad Request",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("Invalid credentials");
      });

      it("should handle non-string detail in response data", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: { detail: { error: "complex object" } },
          status: 400,
          statusText: "Bad Request",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("An error occurred");
      });

      it("should extract message from response data", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: { message: "Something went wrong" },
          status: 400,
          statusText: "Bad Request",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("Something went wrong");
      });

      it("should handle 401 unauthorized", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: {},
          status: 401,
          statusText: "Unauthorized",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("Unauthorized. Please log in again.");
      });

      it("should handle 403 forbidden", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: {},
          status: 403,
          statusText: "Forbidden",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("You don't have permission to perform this action.");
      });

      it("should handle 404 not found", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: {},
          status: 404,
          statusText: "Not Found",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("Resource not found.");
      });

      it("should handle 422 unprocessable entity", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: {},
          status: 422,
          statusText: "Unprocessable Entity",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("Invalid data provided. Please check your input.");
      });

      it("should handle 429 too many requests", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: {},
          status: 429,
          statusText: "Too Many Requests",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("Too many requests. Please try again later.");
      });

      it("should handle 500 server error", () => {
        const error = new MockAxiosError("Request failed");
        error.response = {
          data: {},
          status: 500,
          statusText: "Internal Server Error",
          headers: {},
          config: {},
        };
        expect(parseApiError(error)).toBe("Server error. Please try again later.");
      });

      it("should handle network error", () => {
        const error = new MockAxiosError("Network Error");
        error.message = "Network Error";
        expect(parseApiError(error)).toBe("Network error. Please check your connection.");
      });

      it("should return error message for other axios errors", () => {
        const error = new MockAxiosError("Custom error message");
        expect(parseApiError(error)).toBe("Custom error message");
      });

      it("should return default message when axios error has no message", () => {
        const error = new MockAxiosError();
        error.message = "";
        expect(parseApiError(error)).toBe("An unexpected error occurred");
      });
    });
  });
});
