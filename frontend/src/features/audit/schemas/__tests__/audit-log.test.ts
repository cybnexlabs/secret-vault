import { AuditLogResponseSchema } from "../audit-log";

describe("Audit Log Schemas Integration Tests", () => {
  describe("AuditLogResponseSchema", () => {
    it("should validate a complete audit log response", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "secret.create",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null resource_id", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "user.login",
        resource_type: "user",
        resource_id: null,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null team_id", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "user.login",
        resource_type: "user",
        resource_id: 10,
        team_id: null,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null ip_address", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "secret.view",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: null,
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with null user_agent", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "secret.update",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: null,
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with all nullable fields null", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "system.startup",
        resource_type: "system",
        resource_id: null,
        team_id: null,
        ip_address: null,
        user_agent: null,
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject missing required id", () => {
      const invalidData = {
        user_id: 10,
        action: "secret.create",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing required user_id", () => {
      const invalidData = {
        id: 1,
        action: "secret.create",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing required action", () => {
      const invalidData = {
        id: 1,
        user_id: 10,
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing required resource_type", () => {
      const invalidData = {
        id: 1,
        user_id: 10,
        action: "secret.create",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing required created_at", () => {
      const invalidData = {
        id: 1,
        user_id: 10,
        action: "secret.create",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-number id", () => {
      const invalidData = {
        id: "1",
        user_id: 10,
        action: "secret.create",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-number user_id", () => {
      const invalidData = {
        id: 1,
        user_id: "10",
        action: "secret.create",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-string action", () => {
      const invalidData = {
        id: 1,
        user_id: 10,
        action: 123,
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject non-string resource_type", () => {
      const invalidData = {
        id: 1,
        user_id: 10,
        action: "secret.create",
        resource_type: 123,
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should validate various action types", () => {
      const actions = [
        "secret.create",
        "secret.update",
        "secret.delete",
        "secret.view",
        "team.create",
        "team.update",
        "user.login",
        "user.logout",
      ];

      actions.forEach((action) => {
        const validData = {
          id: 1,
          user_id: 10,
          action,
          resource_type: "secret",
          resource_id: 5,
          team_id: 3,
          ip_address: "192.168.1.100",
          user_agent: "Mozilla/5.0",
          created_at: "2024-01-15T10:30:00Z",
        };

        const result = AuditLogResponseSchema.safeParse(validData);
        expect(result.success).toBe(true);
      });
    });

    it("should validate IPv4 addresses", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "secret.view",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "10.0.0.1",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate IPv6 addresses", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "secret.view",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "2001:0db8:85a3:0000:0000:8a2e:0370:7334",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate empty string action", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "",
        resource_type: "secret",
        resource_id: 5,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate with zero resource_id", () => {
      const validData = {
        id: 1,
        user_id: 10,
        action: "secret.view",
        resource_type: "secret",
        resource_id: 0,
        team_id: 3,
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        created_at: "2024-01-15T10:30:00Z",
      };

      const result = AuditLogResponseSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });
});
