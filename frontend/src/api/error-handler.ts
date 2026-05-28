import { AxiosError } from "axios";
import { toast } from "sonner";

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: unknown;
}

/**
 * Extract error message from API error response
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response) {
      const data = error.response.data;

      if (error.response.status === 422 && data?.detail) {
        if (Array.isArray(data.detail)) {
          return data.detail.map((err: { msg: string }) => err.msg).join(", ");
        }
        return typeof data.detail === "string" ? data.detail : "Validation error";
      }

      if (error.response.status === 429) {
        return data?.detail || "Too many requests. Please try again later.";
      }

      if (data?.detail) {
        return typeof data.detail === "string" ? data.detail : "An error occurred";
      }

      if (data?.message) {
        return data.message;
      }

      return error.response.statusText || "An error occurred";
    }

    if (error.request) {
      return "Network error. Please check your connection.";
    }

    return error.message || "Failed to make request";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred";
}

/**
 * Parse API error into structured format
 */
export function parseApiError(error: unknown): ApiError {
  if (error instanceof AxiosError) {
    return {
      message: getErrorMessage(error),
      status: error.response?.status,
      code: error.code,
      details: error.response?.data,
    };
  }

  return {
    message: getErrorMessage(error),
  };
}

/**
 * Handle API error with toast notification
 */
export function handleApiError(error: unknown, customMessage?: string): void {
  const apiError = parseApiError(error);
  const message = customMessage || apiError.message;

  toast.error(message);

  if (import.meta.env.DEV) {
    console.error("API Error:", apiError);
  }
}

/**
 * Check if error is a specific HTTP status
 */
export function isHttpStatus(error: unknown, status: number): boolean {
  return error instanceof AxiosError && error.response?.status === status;
}

/**
 * Check if error is a validation error (422)
 */
export function isValidationError(error: unknown): boolean {
  return isHttpStatus(error, 422);
}

/**
 * Check if error is unauthorized (401)
 */
export function isUnauthorizedError(error: unknown): boolean {
  return isHttpStatus(error, 401);
}

/**
 * Check if error is forbidden (403)
 */
export function isForbiddenError(error: unknown): boolean {
  return isHttpStatus(error, 403);
}

/**
 * Check if error is not found (404)
 */
export function isNotFoundError(error: unknown): boolean {
  return isHttpStatus(error, 404);
}

/**
 * Check if error is rate limit (429)
 */
export function isRateLimitError(error: unknown): boolean {
  return isHttpStatus(error, 429);
}

/**
 * Check if error is server error (5xx)
 */
export function isServerError(error: unknown): boolean {
  if (error instanceof AxiosError && error.response) {
    return error.response.status >= 500 && error.response.status < 600;
  }
  return false;
}

/**
 * Check if error is network error
 */
export function isNetworkError(error: unknown): boolean {
  return error instanceof AxiosError && !error.response && !!error.request;
}
