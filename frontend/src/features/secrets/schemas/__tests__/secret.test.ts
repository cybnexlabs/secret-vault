import {
  SecretCreateSchema,
  SecretUpdateSchema,
  SecretResponseSchema,
  SecretDecryptedSchema,
} from "../secret";

describe("Secret Schemas Integration Tests", () => {
  describe("SecretCreateSchema", () => {
    it("should validate a valid secret creation payload", () => {
      const validData = {
        name: "API_KEY",
        value: "secret-value-123",
        team_id: 1,
        key_type: "API Key",
      };

      const result = SecretCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate without optional fields", () => {
      const validData = {
        name: "API_KEY",
        value: "secret-value-123",
        team_id: 1,
      };

      const result = SecretCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty name", () => {
      const invalidData = {
        name: "",
        value: "secret-value-123",
        team_id: 1,
      };

      const result = SecretCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject empty value", () => {
      const invalidData = {
        name: "API_KEY",
        value: "",
        team_id: 1,
      };

      const result = SecretCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing required fields", () => {
      const invalidData = {
        name: "API_KEY",
      };

      const result = SecretCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept null key_type", () => {
      const validData = {
        name: "API_KEY",
        value: "secret-value-123",
        team_id: 1,
        key_type: null,
      };

      const result = SecretCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("SecretUpdateSchema", () => {
    it("should validate partial updates", () => {
      const validData = {
        name: "NEW_API_KEY",
      };

      const result = SecretUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate value update only", () => {
      const validData = {
        value: "new-secret-value",
      };

      const result = SecretUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate key_type update", () => {
      const validData = {
        key_type: "Password",
      };

      const result = SecretUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should allow empty object for no updates", () => {
      const validData = {};

      const result = SecretUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty string for name if provided", () => {
      const invalidData = {
        name: "",
      };

      const result = SecretUpdateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("SecretResponseSchema", () => {
    it("should validate a complete secret response", () => {
      const validData = {
        id: 1,
        name: "API_KEY",
        team_id: 5,
        key_type: "API Key",
        expires_at: "2024-12-31T23:59:59Z",
        expires_in_days: 30,
        status: "active",
        encryption_version: 1,
        last_rotated_at: "2024-01-18T12:00:00Z",
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = SecretResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null optional fields", () => {
      const validData = {
        id: 1,
        name: "API_KEY",
        team_id: 5,
        key_type: null,
        expires_at: null,
        expires_in_days: null,
        status: "active",
        encryption_version: 1,
        last_rotated_at: null,
        created_by: null,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = SecretResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject missing required fields", () => {
      const invalidData = {
        id: 1,
        name: "API_KEY",
      };

      const result = SecretResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("SecretDecryptedSchema", () => {
    it("should validate a decrypted secret response", () => {
      const validData = {
        id: 1,
        name: "API_KEY",
        value: "decrypted-secret-value-123",
        team_id: 5,
        key_type: "API Key",
        expires_at: null,
        expires_in_days: null,
        status: "active",
        encryption_version: 1,
        last_rotated_at: "2024-01-18T12:00:00Z",
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = SecretDecryptedSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should require value field unlike SecretResponse", () => {
      const invalidData = {
        id: 1,
        name: "API_KEY",
        team_id: 5,
        key_type: null,
        expires_at: null,
        expires_in_days: null,
        status: "active",
        encryption_version: 1,
        last_rotated_at: null,
        created_by: null,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = SecretDecryptedSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});
