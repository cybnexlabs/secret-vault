import { useMemo } from "react";
import { useTeamStore } from "@/features/teams/stores/team-store";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import type { TeamWithMembers } from "@/features/teams/schemas";
import type { UserResponse } from "@/features/auth/schemas";

export type TeamRole = "admin" | "developer" | "viewer";

export interface Permissions {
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

/**
 * Shared helper function to calculate permissions based on team and user
 * @param currentTeam - The current team context
 * @param user - The current user
 * @returns Permissions object with all permission flags
 */
export function getPermissions(
  currentTeam: TeamWithMembers | null,
  user: UserResponse | null
): Permissions {
  const currentRole: TeamRole | null = (() => {
    if (!currentTeam || !user) return null;

    if (currentTeam.owner_id === user.id) return "admin";

    const membership = currentTeam.members.find((m) => m.user_id === user.id);
    return (membership?.role as TeamRole) || null;
  })();

  const isAdmin = currentRole === "admin";
  const isDeveloper = currentRole === "developer";
  const isViewer = currentRole === "viewer";

  return {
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
}

/**
 * Hook to get current user's permissions based on their role in the active team
 */
export function usePermissions(): Permissions {
  const currentTeam = useTeamStore((state) => state.currentTeam);
  const user = useAuthStore((state) => state.user);

  return useMemo(() => getPermissions(currentTeam, user), [currentTeam, user]);
}
