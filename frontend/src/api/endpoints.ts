export const API_ENDPOINTS = {
  // Auth
  REGISTER: "/auth/register",
  LOGIN: "/auth/login",
  GITHUB_LOGIN: "/auth/github/login",
  GITHUB_CALLBACK: "/auth/github/callback",
  REFRESH: "/auth/refresh",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  LOGOUT: "/auth/logout",
  ME: "/auth/me",

  // Users
  USERS: "/users",
  USER_BY_ID: (id: number) => `/users/${id}`,

  // Secrets
  SECRETS: "/secrets",
  SECRET_BY_ID: (id: number) => `/secrets/${id}`,
  SECRET_DECRYPT: (id: number) => `/secrets/${id}/decrypt`,
  SECRET_ROTATE: (id: number) => `/secrets/${id}/rotate`,

  // Teams
  TEAMS: "/teams",
  TEAM_BY_ID: (id: number) => `/teams/${id}`,
  TEAM_MEMBERS: (teamId: number) => `/teams/${teamId}/members`,
  TEAM_MEMBER: (teamId: number, userId: number) => `/teams/${teamId}/members/${userId}`,

  // Audit Logs
  AUDIT_LOGS: "/audit_logs",
} as const;
