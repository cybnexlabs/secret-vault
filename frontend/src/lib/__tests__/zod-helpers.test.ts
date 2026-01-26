import { emailSchema } from '../zod-helpers';

describe('zod-helpers', () => {
  describe('emailSchema', () => {
    it('should validate correct email addresses', () => {
      const schema = emailSchema();
      
      expect(schema.safeParse('user@example.com').success).toBe(true);
      expect(schema.safeParse('test.user@domain.co.uk').success).toBe(true);
      expect(schema.safeParse('user+tag@example.com').success).toBe(true);
      expect(schema.safeParse('user_name@example.com').success).toBe(true);
      expect(schema.safeParse('123@example.com').success).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      const schema = emailSchema();
      
      expect(schema.safeParse('invalid').success).toBe(false);
      expect(schema.safeParse('invalid@').success).toBe(false);
      expect(schema.safeParse('@example.com').success).toBe(false);
      expect(schema.safeParse('invalid@domain').success).toBe(false);
      expect(schema.safeParse('invalid @domain.com').success).toBe(false);
      expect(schema.safeParse('').success).toBe(false);
    });

    it('should reject emails with spaces', () => {
      const schema = emailSchema();
      
      expect(schema.safeParse('user @example.com').success).toBe(false);
      expect(schema.safeParse('user@ example.com').success).toBe(false);
      expect(schema.safeParse(' user@example.com').success).toBe(false);
      expect(schema.safeParse('user@example.com ').success).toBe(false);
    });

    it('should provide custom error message', () => {
      const schema = emailSchema();
      
      const result = schema.safeParse('invalid-email');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid email');
      }
    });

    it('should handle edge cases', () => {
      const schema = emailSchema();
      
      expect(schema.safeParse('a@b.c').success).toBe(true);
      expect(schema.safeParse('user@subdomain.example.com').success).toBe(true);
      expect(schema.safeParse('user@example.co').success).toBe(true);
    });
  });
});
