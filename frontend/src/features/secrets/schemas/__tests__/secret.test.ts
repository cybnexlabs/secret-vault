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
        key: "API_KEY",
        value: "secret-value-123",
        team_id: 1,
        description: "Production API key",
      };

      const result = SecretCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate without optional description", () => {
      const validData = {
        key: "API_KEY",
        value: "secret-value-123",
        team_id: 1,
      };

      const result = SecretCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty key", () => {
      const invalidData = {
        key: "",
        value: "secret-value-123",
        team_id: 1,
      };

      const result = SecretCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject empty value", () => {
      const invalidData = {
        key: "API_KEY",
        value: "",
        team_id: 1,
      };

      const result = SecretCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing required fields", () => {
      const invalidData = {
        key: "API_KEY",
      };

      const result = SecretCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept null description", () => {
      const validData = {
        key: "API_KEY",
        value: "secret-value-123",
        team_id: 1,
        description: null,
      };

      const result = SecretCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("SecretUpdateSchema", () => {
    it("should validate partial updates", () => {
      const validData = {
        key: "NEW_API_KEY",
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

    it("should validate description update", () => {
      const validData = {
        description: "Updated description",
      };

      const result = SecretUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should allow empty object for no updates", () => {
      const validData = {};

      const result = SecretUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty string for key if provided", () => {
      const invalidData = {
        key: "",
      };

      const result = SecretUpdateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("SecretResponseSchema", () => {
    it("should validate a complete secret response", () => {
      const validData = {
        id: 1,
        key: "API_KEY",
        team_id: 5,
        description: "Production API key",
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
        last_rotated_at: "2024-01-18T12:00:00Z",
      };

      const result = SecretResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null last_rotated_at", () => {
      const validData = {
        id: 1,
        key: "API_KEY",
        team_id: 5,
        description: null,
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
        last_rotated_at: null,
      };

      const result = SecretResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject missing required fields", () => {
      const invalidData = {
        id: 1,
        key: "API_KEY",
      };

      const result = SecretResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("SecretDecryptedSchema", () => {
    it("should validate a decrypted secret response", () => {
      const validData = {
        id: 1,
        key: "API_KEY",
        value: "decrypted-secret-value-123",
        team_id: 5,
        description: "Production API key",
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
        last_rotated_at: "2024-01-18T12:00:00Z",
      };

      const result = SecretDecryptedSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should require value field unlike SecretResponse", () => {
      const invalidData = {
        id: 1,
        key: "API_KEY",
        team_id: 5,
        description: null,
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
        last_rotated_at: null,
      };

      const result = SecretDecryptedSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});
