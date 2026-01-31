import { formatRelativeTime, inferSecretType } from "../format-helpers";

describe("format-helpers", () => {
  describe("formatRelativeTime", () => {
    it('should return "Never" for null input', () => {
      expect(formatRelativeTime(null)).toBe("Never");
    });

    it('should return "Unknown" for invalid date', () => {
      expect(formatRelativeTime("invalid-date")).toBe("Unknown");
    });

    it("should format valid ISO date to relative time", () => {
      const recentDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(); // 2 hours ago
      const result = formatRelativeTime(recentDate);
      expect(result).toContain("ago");
    });

    it("should format dates from several days ago", () => {
      const oldDate = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(); // 5 days ago
      const result = formatRelativeTime(oldDate);
      expect(result).toContain("ago");
    });
  });

  describe("inferSecretType", () => {
    it('should infer "API Key" for keys with "api"', () => {
      expect(inferSecretType("api_token")).toBe("API Key");
      expect(inferSecretType("API_SECRET")).toBe("API Key");
      expect(inferSecretType("my_api")).toBe("API Key");
    });

    it('should infer "API Key" for keys with "key"', () => {
      expect(inferSecretType("secret_key")).toBe("API Key");
      expect(inferSecretType("encryption_key")).toBe("API Key");
      expect(inferSecretType("KEY_VALUE")).toBe("API Key");
    });

    it('should infer "Token" for keys with "token"', () => {
      expect(inferSecretType("auth_token")).toBe("Token");
      expect(inferSecretType("TOKEN_SECRET")).toBe("Token");
      expect(inferSecretType("bearer_token")).toBe("Token");
    });

    it('should infer "Token" for keys with "access"', () => {
      expect(inferSecretType("access_secret")).toBe("Token");
      expect(inferSecretType("ACCESS_TOKEN")).toBe("Token");
    });

    it('should default to "Password" for other keys', () => {
      expect(inferSecretType("database_password")).toBe("Password");
      expect(inferSecretType("user_secret")).toBe("Password");
      expect(inferSecretType("credentials")).toBe("Password");
      expect(inferSecretType("secret")).toBe("Password");
    });

    it("should be case insensitive", () => {
      expect(inferSecretType("API_KEY")).toBe("API Key");
      expect(inferSecretType("Api_Key")).toBe("API Key");
      expect(inferSecretType("TOKEN")).toBe("Token");
      expect(inferSecretType("Token")).toBe("Token");
    });
  });
});
