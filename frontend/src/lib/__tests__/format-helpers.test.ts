import {
  formatRelativeTime,
  inferSecretType,
  computeExpiresAt,
  inferExpiryPreset,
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

  describe("computeExpiresAt", () => {
    it('should return null for "none" preset', () => {
      expect(computeExpiresAt("none")).toBe(null);
    });

    it("should compute ISO date for 30 days preset", () => {
      const result = computeExpiresAt("30");
      expect(result).not.toBe(null);
      if (result) {
        const date = new Date(result);
        const expectedDate = new Date(Date.now() + 30 * 86400000);
        // Allow 1 second tolerance for test execution time
        expect(Math.abs(date.getTime() - expectedDate.getTime())).toBeLessThan(1000);
      }
    });

    it("should compute ISO date for other presets", () => {
      const presets = ["60", "90", "180"];
      presets.forEach((preset) => {
        const result = computeExpiresAt(preset);
        expect(result).not.toBe(null);
        if (result) {
          const date = new Date(result);
          const expectedDate = new Date(Date.now() + Number(preset) * 86400000);
          expect(Math.abs(date.getTime() - expectedDate.getTime())).toBeLessThan(1000);
        }
      });
    });
  });

  describe("inferExpiryPreset", () => {
    it('should return "none" for null expires_at', () => {
      expect(inferExpiryPreset(null)).toBe("none");
    });

    it("should infer closest preset for 30 days", () => {
      const expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
      expect(inferExpiryPreset(expiresAt)).toBe("30");
    });

    it("should infer closest preset for 60 days", () => {
      const expiresAt = new Date(Date.now() + 60 * 86400000).toISOString();
      expect(inferExpiryPreset(expiresAt)).toBe("60");
    });

    it("should infer closest preset for 90 days", () => {
      const expiresAt = new Date(Date.now() + 90 * 86400000).toISOString();
      expect(inferExpiryPreset(expiresAt)).toBe("90");
    });

    it("should infer closest preset for 180 days", () => {
      const expiresAt = new Date(Date.now() + 180 * 86400000).toISOString();
      expect(inferExpiryPreset(expiresAt)).toBe("180");
    });

    it("should snap to closest preset for intermediate values", () => {
      // 45 days should snap to 30 or 60 (closer to 30)
      const expiresAt45 = new Date(Date.now() + 45 * 86400000).toISOString();
      expect(inferExpiryPreset(expiresAt45)).toBe("30");

      // 75 days should snap to 60 or 90 (closer to 60)
      const expiresAt75 = new Date(Date.now() + 75 * 86400000).toISOString();
      expect(inferExpiryPreset(expiresAt75)).toBe("60");
    });
  });
});
