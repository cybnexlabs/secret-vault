export const API_ENDPOINTS = {
  // Auth
  REGISTER: "/auth/register",
  LOGIN: "/auth/login",
  GITHUB_OAUTH: "/auth/github",
  REFRESH: "/auth/refresh",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  LOGOUT: "/auth/logout",
  ME: "/auth/me",

  // Users
  USERS: "/users",
  USER_BY_ID: (id: number) => `/users/${id}`,
  USERS_ME: "/users/me",
  USERS_ME_PASSWORD: "/users/me/password",

  // Secrets
  SECRETS: "/secrets",
  SECRET_BY_ID: (id: number) => `/secrets/${id}`,
  SECRET_STATS: "/secrets/stats",
  SECRET_GENERATE_RANDOM: "/secrets/generate-random",
  SECRET_ROTATE: (id: number) => `/secrets/${id}/rotate`,
  SECRET_VERSIONS: (id: number) => `/secrets/${id}/versions`,
  SECRET_ROLLBACK: (id: number) => `/secrets/${id}/rollback`,

  // Teams
  TEAMS: "/teams",
  TEAM_BY_ID: (id: number) => `/teams/${id}`,
  TEAM_STATS: (teamId: number) => `/teams/${teamId}/stats`,
  TEAM_MEMBERS: (teamId: number) => `/teams/${teamId}/members`,
  TEAM_MEMBER: (teamId: number, userId: number) => `/teams/${teamId}/members/${userId}`,

  // Audit Logs
  AUDIT_LOGS: "/audit-logs",

  // Secret Logs
  SECRET_LOGS: "/secret-logs",
  SECRET_LOGS_EXPORT: "/secret-logs/export",
  SECRET_LOGS_VERIFY_CHAIN: "/secret-logs/verify-chain",
} as const;
