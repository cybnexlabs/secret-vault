import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "./protected_route";
import { PublicRoute } from "./public_route";
import { ROUTES } from "./routes";
import { AppLayout } from "@/components/layout";

// Placeholder pages (will be created in Step 10)
import { LoginPage } from "@/features/auth/pages/login_page";
import { DashboardPage } from "@/features/dashboard/pages/dashboard_page";
import { SecretsListPage } from "@/features/secrets/pages/secrets_list_page";
import { SecretDetailPage } from "@/features/secrets/pages/secret_detail_page";
import { TeamsListPage } from "@/features/teams/pages/teams_list_page";
import { TeamDetailPage } from "@/features/teams/pages/team_detail_page";
import { AuditLogsPage } from "@/features/audit/pages/audit_logs_page";
import { SettingsPage } from "@/features/settings/pages/settings_page";

export const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    element: (
      <PublicRoute>
        <LoginPage />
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
