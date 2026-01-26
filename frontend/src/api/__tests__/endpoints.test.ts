import { API_ENDPOINTS } from '../endpoints';

describe('endpoints', () => {
  describe('API_ENDPOINTS', () => {
    it('should have correct auth endpoints', () => {
      expect(API_ENDPOINTS.REGISTER).toBe('/auth/register');
      expect(API_ENDPOINTS.LOGIN).toBe('/auth/login');
      expect(API_ENDPOINTS.GITHUB_OAUTH).toBe('/auth/github');
      expect(API_ENDPOINTS.REFRESH).toBe('/auth/refresh');
      expect(API_ENDPOINTS.FORGOT_PASSWORD).toBe('/auth/forgot-password');
      expect(API_ENDPOINTS.RESET_PASSWORD).toBe('/auth/reset-password');
      expect(API_ENDPOINTS.LOGOUT).toBe('/auth/logout');
      expect(API_ENDPOINTS.ME).toBe('/auth/me');
    });

    it('should have correct user endpoints', () => {
      expect(API_ENDPOINTS.USERS).toBe('/users');
    });

    it('should generate correct user by id endpoint', () => {
      expect(API_ENDPOINTS.USER_BY_ID(1)).toBe('/users/1');
      expect(API_ENDPOINTS.USER_BY_ID(123)).toBe('/users/123');
    });

    it('should have correct secret endpoints', () => {
      expect(API_ENDPOINTS.SECRETS).toBe('/secrets');
    });

    it('should generate correct secret by id endpoint', () => {
      expect(API_ENDPOINTS.SECRET_BY_ID(1)).toBe('/secrets/1');
      expect(API_ENDPOINTS.SECRET_BY_ID(456)).toBe('/secrets/456');
    });

    it('should generate correct secret decrypt endpoint', () => {
      expect(API_ENDPOINTS.SECRET_DECRYPT(1)).toBe('/secrets/1/decrypt');
      expect(API_ENDPOINTS.SECRET_DECRYPT(789)).toBe('/secrets/789/decrypt');
    });

    it('should generate correct secret rotate endpoint', () => {
      expect(API_ENDPOINTS.SECRET_ROTATE(1)).toBe('/secrets/1/rotate');
      expect(API_ENDPOINTS.SECRET_ROTATE(999)).toBe('/secrets/999/rotate');
    });

    it('should have correct team endpoints', () => {
      expect(API_ENDPOINTS.TEAMS).toBe('/teams');
    });

    it('should generate correct team by id endpoint', () => {
      expect(API_ENDPOINTS.TEAM_BY_ID(1)).toBe('/teams/1');
      expect(API_ENDPOINTS.TEAM_BY_ID(321)).toBe('/teams/321');
    });

    it('should generate correct team members endpoint', () => {
      expect(API_ENDPOINTS.TEAM_MEMBERS(1)).toBe('/teams/1/members');
      expect(API_ENDPOINTS.TEAM_MEMBERS(654)).toBe('/teams/654/members');
    });

    it('should generate correct team member endpoint', () => {
      expect(API_ENDPOINTS.TEAM_MEMBER(1, 2)).toBe('/teams/1/members/2');
      expect(API_ENDPOINTS.TEAM_MEMBER(10, 20)).toBe('/teams/10/members/20');
    });

    it('should have correct audit log endpoint', () => {
      expect(API_ENDPOINTS.AUDIT_LOGS).toBe('/audit_logs');
    });
  });
});
