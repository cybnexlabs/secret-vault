export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  FORGOT_PASSWORD: "/forgot-password",
  CHANGE_PASSWORD: "/change-password",
  SIGNUP: "/signup",
  GITHUB_CALLBACK: "/auth/github/callback",
  DASHBOARD: "/dashboard",
  SECRETS: "/secrets",
  SECRET_DETAIL: "/secrets/:id",
  TEAMS: "/teams",
  TEAM_DETAIL: "/teams/:id",
  AUDIT_LOGS: "/audit",
  SETTINGS: "/settings",
} as const;

export const toSecretDetail = (id: number) => `/secrets/${id}`;
