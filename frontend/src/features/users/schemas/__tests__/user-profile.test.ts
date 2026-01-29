import {
  UserDetailResponseSchema,
  UserProfileUpdateSchema,
  ProfileFormSchema,
  PasswordChangeRequestSchema,
  PasswordChangeFormSchema,
  AccountDeleteRequestSchema,
  DeleteAccountFormSchema,
} from "../user-profile";

describe("User Profile Schemas", () => {
  describe("UserDetailResponseSchema", () => {
    it("should validate a complete user detail response", () => {
      const validData = {
        id: 1,
        email: "user@example.com",
        username: "johndoe",
        github_username: "testuser",
        github_id: 123456,
        avatar_url: "https://example.com/avatar.jpg",
        is_active: true,
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
        teams_count: 3,
      };

      const result = UserDetailResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null optional fields", () => {
      const validData = {
        id: 1,
        email: "user@example.com",
        username: null,
        github_username: null,
        github_id: null,
        avatar_url: null,
        is_active: true,
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
        teams_count: 0,
      };

      const result = UserDetailResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email", () => {
      const invalidData = {
        id: 1,
        email: "not-an-email",
        username: null,
        github_username: null,
        github_id: null,
        avatar_url: null,
        is_active: true,
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
        teams_count: 0,
      };

      const result = UserDetailResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject invalid avatar_url", () => {
      const invalidData = {
        id: 1,
        email: "user@example.com",
        username: "johndoe",
        github_username: "testuser",
        github_id: 123456,
        avatar_url: "not-a-url",
        is_active: true,
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
        teams_count: 0,
      };

      const result = UserDetailResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("UserProfileUpdateSchema", () => {
    it("should validate profile update with both fields", () => {
      const validData = {
        github_username: "newusername",
        avatar_url: "https://example.com/new-avatar.jpg",
      };

      const result = UserProfileUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null values", () => {
      const validData = {
        github_username: null,
        avatar_url: null,
      };

      const result = UserProfileUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with only github_username", () => {
      const validData = {
        github_username: "newusername",
      };

      const result = UserProfileUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate empty object", () => {
      const validData = {};

      const result = UserProfileUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("ProfileFormSchema", () => {
    it("should validate with valid URL", () => {
      const validData = {
        github_username: "testuser",
        avatar_url: "https://example.com/avatar.jpg",
      };

      const result = ProfileFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with empty string for avatar_url", () => {
      const validData = {
        github_username: "testuser",
        avatar_url: "",
      };

      const result = ProfileFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid URL", () => {
      const invalidData = {
        github_username: "testuser",
        avatar_url: "not-a-url",
      };

      const result = ProfileFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should validate with optional fields omitted", () => {
      const validData = {};

      const result = ProfileFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("PasswordChangeRequestSchema", () => {
    it("should validate valid password change request", () => {
      const validData = {
        current_password: "OldPassword123!",
        new_password: "NewPassword456!",
      };

      const result = PasswordChangeRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty current password", () => {
      const invalidData = {
        current_password: "",
        new_password: "NewPassword456!",
      };

      const result = PasswordChangeRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject weak new password (too short)", () => {
      const invalidData = {
        current_password: "OldPassword123!",
        new_password: "Short1!",
      };

      const result = PasswordChangeRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject weak new password (not enough character classes)", () => {
      const invalidData = {
        current_password: "OldPassword123!",
        new_password: "alllowercase",
      };

      const result = PasswordChangeRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept password with 3 of 4 character classes", () => {
      const validData = {
        current_password: "OldPassword123!",
        new_password: "ValidPass123",
      };

      const result = PasswordChangeRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("PasswordChangeFormSchema", () => {
    it("should validate when passwords match", () => {
      const validData = {
        current_password: "OldPassword123!",
        new_password: "NewPassword456!",
        confirm_password: "NewPassword456!",
      };

      const result = PasswordChangeFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject when passwords do not match", () => {
      const invalidData = {
        current_password: "OldPassword123!",
        new_password: "NewPassword456!",
        confirm_password: "DifferentPassword789!",
      };

      const result = PasswordChangeFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("confirm_password");
      }
    });

    it("should reject empty current password", () => {
      const invalidData = {
        current_password: "",
        new_password: "NewPassword456!",
        confirm_password: "NewPassword456!",
      };

      const result = PasswordChangeFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("AccountDeleteRequestSchema", () => {
    it("should validate correct deletion request", () => {
      const validData = {
        password: "MyPassword123!",
        confirmation: "DELETE MY ACCOUNT",
      };

      const result = AccountDeleteRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject incorrect confirmation text", () => {
      const invalidData = {
        password: "MyPassword123!",
        confirmation: "DELETE MY ACCOUNT PLEASE",
      };

      const result = AccountDeleteRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject lowercase confirmation", () => {
      const invalidData = {
        password: "MyPassword123!",
        confirmation: "delete my account",
      };

      const result = AccountDeleteRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject empty password", () => {
      const invalidData = {
        password: "",
        confirmation: "DELETE MY ACCOUNT",
      };

      const result = AccountDeleteRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("DeleteAccountFormSchema", () => {
    it("should validate valid form data", () => {
      const validData = {
        password: "MyPassword123!",
        confirmation: "DELETE MY ACCOUNT",
      };

      const result = DeleteAccountFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate any confirmation text (validation happens in component)", () => {
      const validData = {
        password: "MyPassword123!",
        confirmation: "some other text",
      };

      const result = DeleteAccountFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty password", () => {
      const invalidData = {
        password: "",
        confirmation: "DELETE MY ACCOUNT",
      };

      const result = DeleteAccountFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject empty confirmation", () => {
      const invalidData = {
        password: "MyPassword123!",
        confirmation: "",
      };

      const result = DeleteAccountFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});
