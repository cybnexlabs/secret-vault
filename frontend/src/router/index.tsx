import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "./protected-route";
import { PublicRoute } from "./public-route";
import { ROUTES } from "./routes";
import { AppLayout } from "@/components/layout";

import { LandingPage } from "@/features/landing/pages/landing-page";
import { LoginPage } from "@/features/auth/pages/login-page";
import { ForgotPasswordPage } from "@/features/auth/pages/forgot-password-page";
import { ChangePasswordPage } from "@/features/auth/pages/change-password-page";
import { SignupPage } from "@/features/auth/pages/signup-page";
import { GitHubCallbackPage } from "@/features/auth/pages/github-callback-page";
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page";
import { SecretsListPage } from "@/features/secrets/pages/secrets-list-page";
import { SecretDetailPage } from "@/features/secrets/pages/secret-detail-page";
import { TeamsListPage } from "@/features/teams/pages/teams-list-page";
import { TeamDetailPage } from "@/features/teams/pages/team-detail-page";
import { AuditLogsPage } from "@/features/audit/pages/audit-logs-page";
import { SettingsPage } from "@/features/settings/pages/settings-page";

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: (
      <PublicRoute>
        <LandingPage />
      </PublicRoute>
    ),
  },
  {
    path: ROUTES.LOGIN,
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  {
    path: ROUTES.FORGOT_PASSWORD,
    element: (
      <PublicRoute>
        <ForgotPasswordPage />
      </PublicRoute>
    ),
  },
  {
    path: ROUTES.CHANGE_PASSWORD,
    element: (
      <PublicRoute>
        <ChangePasswordPage />
      </PublicRoute>
    ),
  },
  {
    path: ROUTES.SIGNUP,
    element: (
      <PublicRoute>
        <SignupPage />
      </PublicRoute>
    ),
  },
  {
    path: ROUTES.GITHUB_CALLBACK,
    element: (
      <PublicRoute>
        <GitHubCallbackPage />
      </PublicRoute>
    ),
  },
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: ROUTES.DASHBOARD,
        element: <DashboardPage />,
      },
      {
        path: ROUTES.SECRETS,
        element: <SecretsListPage />,
      },
      {
        path: ROUTES.SECRET_DETAIL,
        element: <SecretDetailPage />,
      },
      {
        path: ROUTES.TEAMS,
        element: <TeamsListPage />,
      },
      {
        path: ROUTES.TEAM_DETAIL,
        element: <TeamDetailPage />,
      },
      {
        path: ROUTES.AUDIT_LOGS,
        element: <AuditLogsPage />,
      },
      {
        path: ROUTES.SETTINGS,
        element: <SettingsPage />,
      },
    ],
  },
]);
