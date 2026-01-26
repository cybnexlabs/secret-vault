import {
  formatRelativeTime,
  formatExpiresIn,
  calculateSecretStatus,
  inferSecretType,
} from "../format-helpers";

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

  describe("formatExpiresIn", () => {
    it('should return "Never" for null input', () => {
      expect(formatExpiresIn(null)).toBe("Never");
    });

    it('should return "Unknown" for invalid date', () => {
      expect(formatExpiresIn("invalid-date")).toBe("Unknown");
    });

    it('should return "Expired" for dates past expiration', () => {
      const oldDate = new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(); // 100 days ago
      expect(formatExpiresIn(oldDate, 90)).toBe("Expired");
    });

    it("should return days remaining for recent dates", () => {
      const recentDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(); // 10 days ago
      const result = formatExpiresIn(recentDate, 90);
      expect(result).toMatch(/^\d+ days$/);
      expect(parseInt(result)).toBeGreaterThan(70);
      expect(parseInt(result)).toBeLessThan(85);
    });

    it("should use default rotation period of 90 days", () => {
      const recentDate = new Date().toISOString();
      const result = formatExpiresIn(recentDate);
      expect(result).toMatch(/^\d+ days$/);
      expect(parseInt(result)).toBeGreaterThanOrEqual(88);
      expect(parseInt(result)).toBeLessThanOrEqual(90);
    });
  });

  describe("calculateSecretStatus", () => {
    it('should return "active" for null input', () => {
      expect(calculateSecretStatus(null)).toBe("active");
    });

    it('should return "active" for invalid date', () => {
      expect(calculateSecretStatus("invalid-date")).toBe("active");
    });

    it('should return "expired" for dates past expiration', () => {
      const oldDate = new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString();
      expect(calculateSecretStatus(oldDate, 90)).toBe("expired");
    });

    it('should return "expiring-soon" for dates within 30 days of expiration', () => {
      // 70 days ago with 90-day rotation = 20 days until expiration (within 30-day threshold)
      const date = new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString();
      expect(calculateSecretStatus(date, 90)).toBe("expiring-soon");
    });

    it('should return "active" for recently rotated secrets', () => {
      const recentDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
      expect(calculateSecretStatus(recentDate, 90)).toBe("active");
    });

    it("should handle edge case at exactly 30 days remaining", () => {
      const date = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
      expect(calculateSecretStatus(date, 90)).toBe("expiring-soon");
    });

    it("should use default rotation period of 90 days", () => {
      const recentDate = new Date().toISOString();
      expect(calculateSecretStatus(recentDate)).toBe("active");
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
