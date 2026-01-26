import axios from "axios";

export function parseApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    // Check for response error message
    if (error.response?.data?.detail) {
      return typeof error.response.data.detail === "string"
        ? error.response.data.detail
        : "An error occurred";
    }

    // Check for response message
    if (error.response?.data?.message) {
      return error.response.data.message;
    }

    // Handle specific status codes
    if (error.response?.status === 401) {
      return "Unauthorized. Please log in again.";
    }

    if (error.response?.status === 403) {
      return "You don't have permission to perform this action.";
    }

    if (error.response?.status === 404) {
      return "Resource not found.";
    }

    if (error.response?.status === 422) {
      return "Invalid data provided. Please check your input.";
    }

    if (error.response?.status === 429) {
      return "Too many requests. Please try again later.";
    }

    if (error.response?.status === 500) {
      return "Server error. Please try again later.";
    }

    // Network error
    if (error.message === "Network Error") {
      return "Network error. Please check your connection.";
    }

    return error.message || "An unexpected error occurred";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred";
}
