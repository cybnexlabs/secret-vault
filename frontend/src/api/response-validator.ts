import type { AxiosResponse } from "axios";
import { z } from "zod";

/**
 * Validates API response data against a Zod schema
 */
export function validateResponse<T>(
  response: AxiosResponse,
  schema?: z.ZodType<T>
): AxiosResponse<T> {
  // Skip validation if no schema provided
  if (!schema) {
    return response;
  }

  try {
    // Validate response data
    const validated = schema.parse(response.data);
    return { ...response, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Log validation error in development
      if (import.meta.env.DEV) {
        console.error("API Response Validation Error:", {
          url: response.config.url,
          status: response.status,
          errors: error.issues,
          data: response.data,
        });
      }

      // Throw a more user-friendly error
      throw new Error(
        `Invalid API response format from ${response.config.url}: ${error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join(", ")}`
      );
    }
    throw error;
  }
}

/**
 * Creates a typed API call with automatic response validation
 */
export function createValidatedCall<TResponse>(
  apiCall: () => Promise<AxiosResponse>,
  schema: z.ZodType<TResponse>
): () => Promise<AxiosResponse<TResponse>> {
  return async () => {
    const response = await apiCall();
    return validateResponse(response, schema);
  };
}

/**
 * Creates a typed API call with parameters and automatic response validation
 */
export function createValidatedCallWithParams<TParams, TResponse>(
  apiCall: (params: TParams) => Promise<AxiosResponse>,
  schema: z.ZodType<TResponse>
): (params: TParams) => Promise<AxiosResponse<TResponse>> {
  return async (params: TParams) => {
    const response = await apiCall(params);
    return validateResponse(response, schema);
  };
}
