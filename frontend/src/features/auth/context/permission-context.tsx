import { createContext, useContext, type ReactNode } from "react";
import { teamStore } from "@/features/teams/stores/team-store";
import { authStore } from "@/features/auth/stores/auth-store";

export type TeamRole = "admin" | "developer" | "viewer";

export interface PermissionContextValue {
  currentRole: TeamRole | null;
  canCreateSecrets: boolean;
  canUpdateSecrets: boolean;
  canDeleteSecrets: boolean;
  canRotateSecrets: boolean;
  canViewAuditLogs: boolean;
  canManageTeam: boolean;
  canManageMembers: boolean;
  isAdmin: boolean;
  isDeveloper: boolean;
  isViewer: boolean;
}

const PermissionContext = createContext<PermissionContextValue | undefined>(undefined);

interface PermissionProviderProps {
  children: ReactNode;
}

export function PermissionProvider({ children }: PermissionProviderProps) {
  const currentTeam = teamStore((state) => state.currentTeam);
  const user = authStore((state) => state.user);

  // Determine user's role in current team
  const currentRole: TeamRole | null = (() => {
    if (!currentTeam || !user) return null;

    // Check if user is team owner (implicit admin)
    if (currentTeam.created_by === user.id) return "admin";

    // Find user's membership role
    const membership = currentTeam.members?.find((m) => m.user_id === user.id);
    return (membership?.role as TeamRole) || null;
  })();

  // Permission calculations
  const isAdmin = currentRole === "admin";
  const isDeveloper = currentRole === "developer";
  const isViewer = currentRole === "viewer";

  const permissions: PermissionContextValue = {
    currentRole,
    canCreateSecrets: isAdmin || isDeveloper,
    canUpdateSecrets: isAdmin || isDeveloper,
    canDeleteSecrets: isAdmin,
    canRotateSecrets: isAdmin || isDeveloper,
    canViewAuditLogs: isAdmin,
    canManageTeam: isAdmin,
    canManageMembers: isAdmin,
    isAdmin,
    isDeveloper,
    isViewer,
  };

  return <PermissionContext.Provider value={permissions}>{children}</PermissionContext.Provider>;
}

export function usePermissions(): PermissionContextValue {
  const context = useContext(PermissionContext);
  if (context === undefined) {
    throw new Error("usePermissions must be used within a PermissionProvider");
  }
  return context;
}
