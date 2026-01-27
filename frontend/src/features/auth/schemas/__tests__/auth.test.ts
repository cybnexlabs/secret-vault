import {
  TokenSchema,
  RegisterRequestSchema,
  LoginRequestSchema,
  SignupFormSchema,
  ForgotPasswordRequestSchema,
  ResetPasswordRequestSchema,
  MessageResponseSchema,
  RegisterResponseSchema,
  LoginResponseSchema,
} from "../auth";

describe("Auth Schemas Integration Tests", () => {
  describe("TokenSchema", () => {
    it("should validate a valid token", () => {
      const validData = {
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
      };

      const result = TokenSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should use default token_type when not provided", () => {
      const validData = {
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
      };

      const result = TokenSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.token_type).toBe("bearer");
      }
    });

    it("should reject missing access_token", () => {
      const invalidData = {
        token_type: "bearer",
      };

      const result = TokenSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-string access_token", () => {
      const invalidData = {
        access_token: 12345,
        token_type: "bearer",
      };

      const result = TokenSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept empty string access_token", () => {
      const validData = {
        access_token: "",
        token_type: "bearer",
      };

      const result = TokenSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("RegisterRequestSchema", () => {
    it("should validate a valid registration request", () => {
      const validData = {
        email: "user@example.com",
        password: "Password123",
      };

      const result = RegisterRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email format", () => {
      const invalidData = {
        email: "invalid-email",
        password: "Password123",
      };

      const result = RegisterRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject password shorter than 8 characters", () => {
      const invalidData = {
        email: "user@example.com",
        password: "Pass1",
      };

      const result = RegisterRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject password with less than 3 character classes", () => {
      const invalidData = {
        email: "user@example.com",
        password: "password123",
      };

      const result = RegisterRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept password exactly 8 characters with 3+ character classes", () => {
      const validData = {
        email: "user@example.com",
        password: "Pass1234",
      };

      const result = RegisterRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject password exceeding max length", () => {
      const invalidData = {
        email: "user@example.com",
        password: "Password123".repeat(10),
      };

      const result = RegisterRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing email", () => {
      const invalidData = {
        password: "Password123",
      };

      const result = RegisterRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing password", () => {
      const invalidData = {
        email: "user@example.com",
      };

      const result = RegisterRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject email with spaces", () => {
      const invalidData = {
        email: "user @example.com",
        password: "Password123",
      };

      const result = RegisterRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept password with special characters", () => {
      const validData = {
        email: "user@example.com",
        password: "Pass@123",
      };

      const result = RegisterRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("LoginRequestSchema", () => {
    it("should validate a valid login request", () => {
      const validData = {
        email: "user@example.com",
        password: "password123",
      };

      const result = LoginRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email format", () => {
      const invalidData = {
        email: "not-an-email",
        password: "password123",
      };

      const result = LoginRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject password shorter than 8 characters", () => {
      const invalidData = {
        email: "user@example.com",
        password: "1234567",
      };

      const result = LoginRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing credentials", () => {
      const invalidData = {};

      const result = LoginRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept complex email formats", () => {
      const validData = {
        email: "user+tag@subdomain.example.co.uk",
        password: "password123",
      };

      const result = LoginRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should accept any password of sufficient length on login", () => {
      const validData = {
        email: "user@example.com",
        password: "simplepassword",
      };

      const result = LoginRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("ForgotPasswordRequestSchema", () => {
    it("should validate a valid forgot password request", () => {
      const validData = {
        email: "user@example.com",
      };

      const result = ForgotPasswordRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email format", () => {
      const invalidData = {
        email: "invalid",
      };

      const result = ForgotPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing email", () => {
      const invalidData = {};

      const result = ForgotPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject empty email", () => {
      const invalidData = {
        email: "",
      };

      const result = ForgotPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("ResetPasswordRequestSchema", () => {
    it("should validate a valid reset password request", () => {
      const validData = {
        token: "reset-token-123456",
        new_password: "NewPassword123",
      };

      const result = ResetPasswordRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject password shorter than 8 characters", () => {
      const invalidData = {
        token: "reset-token-123456",
        new_password: "Short1",
      };

      const result = ResetPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject password with less than 3 character classes", () => {
      const invalidData = {
        token: "reset-token-123456",
        new_password: "newpassword123",
      };

      const result = ResetPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing token", () => {
      const invalidData = {
        new_password: "NewPassword123",
      };

      const result = ResetPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing new_password", () => {
      const invalidData = {
        token: "reset-token-123456",
      };

      const result = ResetPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept empty string token", () => {
      const validData = {
        token: "",
        new_password: "NewPassword123",
      };

      const result = ResetPasswordRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should accept exactly 8 character password with 3+ classes", () => {
      const validData = {
        token: "reset-token-123456",
        new_password: "Pass1234",
      };

      const result = ResetPasswordRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject password exceeding max length", () => {
      const invalidData = {
        token: "reset-token-123456",
        new_password: "NewPassword123".repeat(10),
      };

      const result = ResetPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept password with special characters", () => {
      const validData = {
        token: "reset-token-123456",
        new_password: "New@Pass123",
      };

      const result = ResetPasswordRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("MessageResponseSchema", () => {
    it("should validate a valid message response", () => {
      const validData = {
        message: "Operation successful",
      };

      const result = MessageResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should accept empty string message", () => {
      const validData = {
        message: "",
      };

      const result = MessageResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject missing message", () => {
      const invalidData = {};

      const result = MessageResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-string message", () => {
      const invalidData = {
        message: 123,
      };

      const result = MessageResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("RegisterResponseSchema", () => {
    it("should validate a complete registration response", () => {
      const validData = {
        user_id: 123,
        email: "user@example.com",
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
      };

      const result = RegisterResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should use default token_type when not provided", () => {
      const validData = {
        user_id: 123,
        email: "user@example.com",
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
      };

      const result = RegisterResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.token_type).toBe("bearer");
      }
    });

    it("should reject missing user_id", () => {
      const invalidData = {
        email: "user@example.com",
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
      };

      const result = RegisterResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing email", () => {
      const invalidData = {
        user_id: 123,
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
      };

      const result = RegisterResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing access_token", () => {
      const invalidData = {
        user_id: 123,
        email: "user@example.com",
        token_type: "bearer",
      };

      const result = RegisterResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-number user_id", () => {
      const invalidData = {
        user_id: "123",
        email: "user@example.com",
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
      };

      const result = RegisterResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("LoginResponseSchema", () => {
    it("should validate a complete login response", () => {
      const validData = {
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
        user: {
          id: 123,
          email: "user@example.com",
          is_active: true,
        },
      };

      const result = LoginResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should use default token_type when not provided", () => {
      const validData = {
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        user: {
          id: 123,
          email: "user@example.com",
          is_active: true,
        },
      };

      const result = LoginResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.token_type).toBe("bearer");
      }
    });

    it("should reject missing user object", () => {
      const invalidData = {
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
      };

      const result = LoginResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject incomplete user object", () => {
      const invalidData = {
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
        user: {
          id: 123,
          email: "user@example.com",
        },
      };

      const result = LoginResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should validate with inactive user", () => {
      const validData = {
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
        user: {
          id: 123,
          email: "user@example.com",
          is_active: false,
        },
      };

      const result = LoginResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject non-boolean is_active", () => {
      const invalidData = {
        access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        token_type: "bearer",
        user: {
          id: 123,
          email: "user@example.com",
          is_active: "true",
        },
      };

      const result = LoginResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing access_token", () => {
      const invalidData = {
        token_type: "bearer",
        user: {
          id: 123,
          email: "user@example.com",
          is_active: true,
        },
      };

      const result = LoginResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("ForgotPasswordFormSchema", () => {
    it("should validate a valid forgot password form", () => {
      const validData = {
        email: "user@example.com",
      };

      const result = ForgotPasswordRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email format", () => {
      const invalidData = {
        email: "invalid-email",
      };

      const result = ForgotPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing email", () => {
      const invalidData = {};

      const result = ForgotPasswordRequestSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept complex email formats", () => {
      const validData = {
        email: "user+tag@subdomain.example.co.uk",
      };

      const result = ForgotPasswordRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("SignupFormSchema", () => {
    it("should validate a valid signup form", () => {
      const validData = {
        email: "user@example.com",
        password: "Password123",
        confirmPassword: "Password123",
      };

      const result = SignupFormSchema.safeParse(validData);

      expect(result.success).toBe(true);
    });

    it("should reject when passwords do not match", () => {
      const invalidData = {
        email: "user@example.com",
        password: "Password123",
        confirmPassword: "Different123",
      };

      const result = SignupFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("confirmPassword");
        expect(result.error.issues[0].message).toBe("Passwords do not match");
      }
    });

    it("should reject invalid email format", () => {
      const invalidData = {
        email: "invalid-email",
        password: "Password123",
        confirmPassword: "Password123",
      };

      const result = SignupFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject password shorter than 8 characters", () => {
      const invalidData = {
        email: "user@example.com",
        password: "Pass1",
        confirmPassword: "Pass1",
      };

      const result = SignupFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject password with less than 3 character classes", () => {
      const invalidData = {
        email: "user@example.com",
        password: "password123",
        confirmPassword: "password123",
      };

      const result = SignupFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept password exactly 8 characters with 3+ classes", () => {
      const validData = {
        email: "user@example.com",
        password: "Pass1234",
        confirmPassword: "Pass1234",
      };

      const result = SignupFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject password exceeding max length", () => {
      const invalidData = {
        email: "user@example.com",
        password: "Password123".repeat(10),
        confirmPassword: "Password123".repeat(10),
      };

      const result = SignupFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing email", () => {
      const invalidData = {
        password: "Password123",
        confirmPassword: "Password123",
      };

      const result = SignupFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing password", () => {
      const invalidData = {
        email: "user@example.com",
        confirmPassword: "Password123",
      };

      const result = SignupFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing confirmPassword", () => {
      const invalidData = {
        email: "user@example.com",
        password: "Password123",
      };

      const result = SignupFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept password with special characters", () => {
      const validData = {
        email: "user@example.com",
        password: "Pass@123",
        confirmPassword: "Pass@123",
      };

      const result = SignupFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should accept complex email formats", () => {
      const validData = {
        email: "user+tag@subdomain.example.co.uk",
        password: "Password123",
        confirmPassword: "Password123",
      };

      const result = SignupFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });
});
