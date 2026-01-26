import {
  TeamCreateSchema,
  TeamUpdateSchema,
  TeamResponseSchema,
  TeamMemberCreateSchema,
  TeamMemberResponseSchema,
  TeamWithMembersSchema,
} from "../team";

describe("Team Schemas Integration Tests", () => {
  describe("TeamCreateSchema", () => {
    it("should validate a valid team creation payload", () => {
      const validData = {
        name: "Engineering Team",
        description: "Main engineering team",
      };

      const result = TeamCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate without optional description", () => {
      const validData = {
        name: "Engineering Team",
      };

      const result = TeamCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty name", () => {
      const invalidData = {
        name: "",
        description: "Some description",
      };

      const result = TeamCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept null description", () => {
      const validData = {
        name: "Engineering Team",
        description: null,
      };

      const result = TeamCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("TeamUpdateSchema", () => {
    it("should validate partial name update", () => {
      const validData = {
        name: "Updated Team Name",
      };

      const result = TeamUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate description update", () => {
      const validData = {
        description: "Updated description",
      };

      const result = TeamUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should allow empty object for no updates", () => {
      const validData = {};

      const result = TeamUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty string for name if provided", () => {
      const invalidData = {
        name: "",
      };

      const result = TeamUpdateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("TeamResponseSchema", () => {
    it("should validate a complete team response", () => {
      const validData = {
        id: 1,
        name: "Engineering Team",
        description: "Main engineering team",
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = TeamResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null description", () => {
      const validData = {
        id: 1,
        name: "Engineering Team",
        description: null,
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = TeamResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject missing required fields", () => {
      const invalidData = {
        id: 1,
        name: "Engineering Team",
      };

      const result = TeamResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("TeamMemberCreateSchema", () => {
    it("should validate team member creation with specified role", () => {
      const validData = {
        user_id: 5,
        role: "admin" as const,
      };

      const result = TeamMemberCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should use default role "developer" when not specified', () => {
      const validData = {
        user_id: 5,
      };

      const result = TeamMemberCreateSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.role).toBe("developer");
      }
    });

    it("should validate all valid roles", () => {
      const roles = ["admin", "developer", "viewer"] as const;

      roles.forEach((role) => {
        const validData = {
          user_id: 5,
          role,
        };
        const result = TeamMemberCreateSchema.safeParse(validData);
        expect(result.success).toBe(true);
      });
    });

    it("should reject invalid role", () => {
      const invalidData = {
        user_id: 5,
        role: "invalid-role",
      };

      const result = TeamMemberCreateSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("TeamMemberResponseSchema", () => {
    it("should validate a complete team member response", () => {
      const validData = {
        id: 1,
        team_id: 10,
        user_id: 5,
        role: "admin" as const,
        joined_at: "2024-01-15T10:30:00Z",
      };

      const result = TeamMemberResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with optional user object", () => {
      const validData = {
        id: 1,
        team_id: 10,
        user_id: 5,
        role: "developer" as const,
        joined_at: "2024-01-15T10:30:00Z",
        user: {
          id: 5,
          email: "user@example.com",
          github_username: null,
          is_active: true,
          created_at: "2024-01-01T10:00:00Z",
          updated_at: "2024-01-15T10:30:00Z",
        },
      };

      const result = TeamMemberResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid role", () => {
      const invalidData = {
        id: 1,
        team_id: 10,
        user_id: 5,
        role: "superadmin",
        joined_at: "2024-01-15T10:30:00Z",
      };

      const result = TeamMemberResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("TeamWithMembersSchema", () => {
    it("should validate team with members array", () => {
      const validData = {
        id: 1,
        name: "Engineering Team",
        description: "Main team",
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
        members: [
          {
            id: 1,
            team_id: 1,
            user_id: 5,
            role: "admin" as const,
            joined_at: "2024-01-15T10:30:00Z",
          },
          {
            id: 2,
            team_id: 1,
            user_id: 6,
            role: "developer" as const,
            joined_at: "2024-01-16T11:00:00Z",
          },
        ],
      };

      const result = TeamWithMembersSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate team with empty members array", () => {
      const validData = {
        id: 1,
        name: "Engineering Team",
        description: "Main team",
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
        members: [],
      };

      const result = TeamWithMembersSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject if members array is missing", () => {
      const invalidData = {
        id: 1,
        name: "Engineering Team",
        description: "Main team",
        created_by: 10,
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-20T14:45:00Z",
      };

      const result = TeamWithMembersSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});
