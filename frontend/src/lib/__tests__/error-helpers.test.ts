import axios, { AxiosError } from 'axios';
import { parseApiError } from '../error-helpers';

describe('error-helpers', () => {
  describe('parseApiError', () => {
    it('should parse axios error with detail string', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: { detail: 'Invalid credentials' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe('Invalid credentials');
    });

    it('should parse axios error with message', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: { message: 'Something went wrong' },
        status: 500,
        statusText: 'Internal Server Error',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe('Something went wrong');
    });

    it('should handle non-string detail', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: { detail: { complex: 'object' } },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe('An error occurred');
    });

    it('should return specific message for 401 Unauthorized', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe('Unauthorized. Please log in again.');
    });

    it('should return specific message for 403 Forbidden', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {},
        status: 403,
        statusText: 'Forbidden',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe("You don't have permission to perform this action.");
    });

    it('should return specific message for 404 Not Found', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {},
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe('Resource not found.');
    });

    it('should return specific message for 422 Validation Error', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {},
        status: 422,
        statusText: 'Unprocessable Entity',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe('Invalid data provided. Please check your input.');
    });

    it('should return specific message for 429 Rate Limit', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {},
        status: 429,
        statusText: 'Too Many Requests',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe('Too many requests. Please try again later.');
    });

    it('should return specific message for 500 Server Error', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {},
        status: 500,
        statusText: 'Internal Server Error',
        headers: {},
        config: {} as any,
      };

      expect(parseApiError(error)).toBe('Server error. Please try again later.');
    });

    it('should handle Network Error', () => {
      const error = new AxiosError('Network Error');
      expect(parseApiError(error)).toBe('Network error. Please check your connection.');
    });

    it('should handle axios error with message', () => {
      const error = new AxiosError('Custom error message');
      expect(parseApiError(error)).toBe('Custom error message');
    });

    it('should handle non-axios Error instance', () => {
      const error = new Error('Generic error');
      expect(parseApiError(error)).toBe('Generic error');
    });

    it('should handle unknown error type', () => {
      const error = 'string error';
      expect(parseApiError(error)).toBe('An unexpected error occurred');
    });

    it('should handle null error', () => {
      expect(parseApiError(null)).toBe('An unexpected error occurred');
    });

    it('should handle undefined error', () => {
      expect(parseApiError(undefined)).toBe('An unexpected error occurred');
    });

    it('should check if error is axios error', () => {
      const axiosErr = new AxiosError('test');
      const regularErr = new Error('test');
      
      expect(axios.isAxiosError(axiosErr)).toBe(true);
      expect(axios.isAxiosError(regularErr)).toBe(false);
    });
  });
});
