import { UserResponseSchema, UserCreateSchema, UserUpdateSchema } from "../user";

describe("User Schemas Integration Tests", () => {
  describe("UserResponseSchema", () => {
    it("should validate a complete user response", () => {
      const validData = {
        id: 1,
        email: "user@example.com",
        username: "johndoe",
        github_username: "githubuser",
        is_active: true,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = UserResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null github_username", () => {
      const validData = {
        id: 1,
        email: "user@example.com",
        username: "johndoe",
        github_username: null,
        is_active: true,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = UserResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email format", () => {
      const invalidData = {
        id: 1,
        email: "not-an-email",
        username: null,
        github_username: null,
        is_active: true,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = UserResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing required fields", () => {
      const invalidData = {
        id: 1,
        email: "user@example.com",
      };

      const result = UserResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-number id", () => {
      const invalidData = {
        id: "1",
        email: "user@example.com",
        username: null,
        github_username: null,
        is_active: true,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = UserResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-boolean is_active", () => {
      const invalidData = {
        id: 1,
        email: "user@example.com",
        username: null,
        github_username: null,
        is_active: "true",
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = UserResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should validate with inactive user", () => {
      const validData = {
        id: 1,
        email: "user@example.com",
        username: "johndoe",
        github_username: "githubuser",
        is_active: false,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = UserResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should accept various valid email formats", () => {
      const validData = {
        id: 1,
        email: "user+tag@subdomain.example.co.uk",
        username: null,
        github_username: null,
        is_active: true,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = UserResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("UserCreateSchema", () => {
    it("should validate a valid user creation payload", () => {
      const validData = {
        email: "newuser@example.com",
        password: "password123",
        github_username: "githubuser",
      };

      const result = UserCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate without optional github_username", () => {
      const validData = {
        email: "newuser@example.com",
        password: "password123",
      };

      const result = UserCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should accept null github_username", () => {
      const validData = {
        email: "newuser@example.com",
        password: "password123",
        github_username: null,
      };

      const result = UserCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email format", () => {
      const invalidData = {
        email: "invalid-email",
        password: "password123",
        github_username: "githubuser",
      };

      const result = UserCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject password shorter than 8 characters", () => {
      const invalidData = {
        email: "newuser@example.com",
        password: "short",
        github_username: "githubuser",
      };

      const result = UserCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept password exactly 8 characters", () => {
      const validData = {
        email: "newuser@example.com",
        password: "12345678",
      };

      const result = UserCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject missing email", () => {
      const invalidData = {
        password: "password123",
      };

      const result = UserCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing password", () => {
      const invalidData = {
        email: "newuser@example.com",
      };

      const result = UserCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject email with spaces", () => {
      const invalidData = {
        email: "user @example.com",
        password: "password123",
      };

      const result = UserCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept empty string github_username", () => {
      const validData = {
        email: "newuser@example.com",
        password: "password123",
        github_username: "",
      };

      const result = UserCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("UserUpdateSchema", () => {
    it("should validate partial email update", () => {
      const validData = {
        email: "updated@example.com",
      };

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate partial password update", () => {
      const validData = {
        password: "newpassword123",
      };

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate partial github_username update", () => {
      const validData = {
        github_username: "newgithubuser",
      };

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate partial is_active update", () => {
      const validData = {
        is_active: false,
      };

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should allow empty object for no updates", () => {
      const validData = {};

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate multiple fields update", () => {
      const validData = {
        email: "updated@example.com",
        password: "newpassword123",
        is_active: false,
      };

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email format if provided", () => {
      const invalidData = {
        email: "not-an-email",
      };

      const result = UserUpdateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject password shorter than 8 characters if provided", () => {
      const invalidData = {
        password: "short",
      };

      const result = UserUpdateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept null github_username", () => {
      const validData = {
        github_username: null,
      };

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject non-boolean is_active if provided", () => {
      const invalidData = {
        is_active: "false",
      };

      const result = UserUpdateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should validate all fields together", () => {
      const validData = {
        email: "completely-updated@example.com",
        password: "newsecurepassword",
        github_username: "updatedgithub",
        is_active: true,
      };

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should accept empty string github_username", () => {
      const validData = {
        github_username: "",
      };

      const result = UserUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });
});
