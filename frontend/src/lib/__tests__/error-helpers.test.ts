import { parseApiError } from "../error-helpers";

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
  });
});
