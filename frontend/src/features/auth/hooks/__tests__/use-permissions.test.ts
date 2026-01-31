import { renderHook } from "@testing-library/react";
import { usePermissions, getPermissions } from "../use-permissions";
import { useTeamStore } from "@/features/teams/stores/team-store";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import type { TeamWithMembers } from "@/features/teams/schemas";
import type { UserResponse } from "@/features/auth/schemas";

// Mock dependencies
jest.mock("@/features/teams/stores/team-store");
jest.mock("@/features/auth/stores/auth-store");

describe("usePermissions", () => {
  const mockUser: UserResponse = {
    id: 1,
    email: "test@example.com",
    username: null,
    github_username: null,
    is_active: true,
    created_at: "2024-01-01",
    updated_at: "2024-01-01",
  };

  const mockTeam: TeamWithMembers = {
    id: 1,
    name: "Test Team",
    description: null,
    owner_id: 2,
    plan: "free",
    created_at: "2024-01-01",
    members: [
      {
        id: 1,
        team_id: 1,
        user_id: 1,
        role: "developer",
        joined_at: "2024-01-01",
      },
      {
        id: 2,
        team_id: 1,
        user_id: 2,
        role: "admin",
        joined_at: "2024-01-01",
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getPermissions helper function", () => {
    it("should return null permissions when no team or user", () => {
      const permissions = getPermissions(null, null);

      expect(permissions.currentRole).toBeNull();
      expect(permissions.canCreateSecrets).toBe(false);
      expect(permissions.canUpdateSecrets).toBe(false);
      expect(permissions.canDeleteSecrets).toBe(false);
      expect(permissions.canRotateSecrets).toBe(false);
      expect(permissions.canViewAuditLogs).toBe(false);
      expect(permissions.canManageTeam).toBe(false);
      expect(permissions.canManageMembers).toBe(false);
      expect(permissions.isAdmin).toBe(false);
      expect(permissions.isDeveloper).toBe(false);
      expect(permissions.isViewer).toBe(false);
    });

    it("should return admin permissions for team owner", () => {
      const ownerUser = { ...mockUser, id: 2 };
      const permissions = getPermissions(mockTeam, ownerUser);

      expect(permissions.currentRole).toBe("admin");
      expect(permissions.isAdmin).toBe(true);
      expect(permissions.isDeveloper).toBe(false);
      expect(permissions.isViewer).toBe(false);
      expect(permissions.canCreateSecrets).toBe(true);
      expect(permissions.canUpdateSecrets).toBe(true);
      expect(permissions.canDeleteSecrets).toBe(true);
      expect(permissions.canRotateSecrets).toBe(true);
      expect(permissions.canViewAuditLogs).toBe(true);
      expect(permissions.canManageTeam).toBe(true);
      expect(permissions.canManageMembers).toBe(true);
    });

    it("should return admin permissions for admin member", () => {
      const adminTeam: TeamWithMembers = {
        ...mockTeam,
        owner_id: 999,
        members: [
          {
            id: 1,
            team_id: 1,
            user_id: 1,
            role: "admin",
            joined_at: "2024-01-01",
          },
        ],
      };

      const permissions = getPermissions(adminTeam, mockUser);

      expect(permissions.currentRole).toBe("admin");
      expect(permissions.isAdmin).toBe(true);
      expect(permissions.canCreateSecrets).toBe(true);
      expect(permissions.canUpdateSecrets).toBe(true);
      expect(permissions.canDeleteSecrets).toBe(true);
      expect(permissions.canRotateSecrets).toBe(true);
      expect(permissions.canViewAuditLogs).toBe(true);
      expect(permissions.canManageTeam).toBe(true);
      expect(permissions.canManageMembers).toBe(true);
    });

    it("should return developer permissions for developer member", () => {
      const permissions = getPermissions(mockTeam, mockUser);

      expect(permissions.currentRole).toBe("developer");
      expect(permissions.isAdmin).toBe(false);
      expect(permissions.isDeveloper).toBe(true);
      expect(permissions.isViewer).toBe(false);
      expect(permissions.canCreateSecrets).toBe(true);
      expect(permissions.canUpdateSecrets).toBe(true);
      expect(permissions.canDeleteSecrets).toBe(false);
      expect(permissions.canRotateSecrets).toBe(true);
      expect(permissions.canViewAuditLogs).toBe(false);
      expect(permissions.canManageTeam).toBe(false);
      expect(permissions.canManageMembers).toBe(false);
    });

    it("should return viewer permissions for viewer member", () => {
      const viewerTeam: TeamWithMembers = {
        ...mockTeam,
        members: [
          {
            id: 1,
            team_id: 1,
            user_id: 1,
            role: "viewer",
            joined_at: "2024-01-01",
          },
        ],
      };

      const permissions = getPermissions(viewerTeam, mockUser);

      expect(permissions.currentRole).toBe("viewer");
      expect(permissions.isAdmin).toBe(false);
      expect(permissions.isDeveloper).toBe(false);
      expect(permissions.isViewer).toBe(true);
      expect(permissions.canCreateSecrets).toBe(false);
      expect(permissions.canUpdateSecrets).toBe(false);
      expect(permissions.canDeleteSecrets).toBe(false);
      expect(permissions.canRotateSecrets).toBe(false);
      expect(permissions.canViewAuditLogs).toBe(false);
      expect(permissions.canManageTeam).toBe(false);
      expect(permissions.canManageMembers).toBe(false);
    });

    it("should return null role when user is not a member of the team", () => {
      const nonMemberUser = { ...mockUser, id: 999 };
      const permissions = getPermissions(mockTeam, nonMemberUser);

      expect(permissions.currentRole).toBeNull();
      expect(permissions.isAdmin).toBe(false);
      expect(permissions.isDeveloper).toBe(false);
      expect(permissions.isViewer).toBe(false);
      expect(permissions.canCreateSecrets).toBe(false);
      expect(permissions.canUpdateSecrets).toBe(false);
      expect(permissions.canDeleteSecrets).toBe(false);
      expect(permissions.canRotateSecrets).toBe(false);
      expect(permissions.canViewAuditLogs).toBe(false);
      expect(permissions.canManageTeam).toBe(false);
      expect(permissions.canManageMembers).toBe(false);
    });
  });

  describe("usePermissions hook", () => {
    it("should return admin permissions when user is team owner", () => {
      const ownerUser = { ...mockUser, id: 2 };

      (useTeamStore as unknown as jest.Mock).mockReturnValue(mockTeam);
      (useAuthStore as unknown as jest.Mock).mockReturnValue(ownerUser);

      const { result } = renderHook(() => usePermissions());

      expect(result.current.currentRole).toBe("admin");
      expect(result.current.isAdmin).toBe(true);
      expect(result.current.canCreateSecrets).toBe(true);
      expect(result.current.canDeleteSecrets).toBe(true);
    });

    it("should return developer permissions when user is developer", () => {
      (useTeamStore as unknown as jest.Mock).mockReturnValue(mockTeam);
      (useAuthStore as unknown as jest.Mock).mockReturnValue(mockUser);

      const { result } = renderHook(() => usePermissions());

      expect(result.current.currentRole).toBe("developer");
      expect(result.current.isDeveloper).toBe(true);
      expect(result.current.canCreateSecrets).toBe(true);
      expect(result.current.canDeleteSecrets).toBe(false);
      expect(result.current.canViewAuditLogs).toBe(false);
    });

    it("should return null permissions when no team is selected", () => {
      (useTeamStore as unknown as jest.Mock).mockReturnValue(null);
      (useAuthStore as unknown as jest.Mock).mockReturnValue(mockUser);

      const { result } = renderHook(() => usePermissions());

      expect(result.current.currentRole).toBeNull();
      expect(result.current.canCreateSecrets).toBe(false);
      expect(result.current.canDeleteSecrets).toBe(false);
    });

    it("should return null permissions when no user is authenticated", () => {
      (useTeamStore as unknown as jest.Mock).mockReturnValue(mockTeam);
      (useAuthStore as unknown as jest.Mock).mockReturnValue(null);

      const { result } = renderHook(() => usePermissions());

      expect(result.current.currentRole).toBeNull();
      expect(result.current.canCreateSecrets).toBe(false);
      expect(result.current.canDeleteSecrets).toBe(false);
    });

    it("should recalculate permissions when team changes", () => {
      (useTeamStore as unknown as jest.Mock).mockReturnValue(mockTeam);
      (useAuthStore as unknown as jest.Mock).mockReturnValue(mockUser);

      const { result, rerender } = renderHook(() => usePermissions());

      expect(result.current.currentRole).toBe("developer");

      // Change to admin team
      const adminTeam = {
        ...mockTeam,
        owner_id: 1,
      };
      (useTeamStore as unknown as jest.Mock).mockReturnValue(adminTeam);

      rerender();

      expect(result.current.currentRole).toBe("admin");
      expect(result.current.canDeleteSecrets).toBe(true);
    });

    it("should recalculate permissions when user changes", () => {
      (useTeamStore as unknown as jest.Mock).mockReturnValue(mockTeam);
      (useAuthStore as unknown as jest.Mock).mockReturnValue(mockUser);

      const { result, rerender } = renderHook(() => usePermissions());

      expect(result.current.currentRole).toBe("developer");

      // Change to owner user
      const ownerUser = { ...mockUser, id: 2 };
      (useAuthStore as unknown as jest.Mock).mockReturnValue(ownerUser);

      rerender();

      expect(result.current.currentRole).toBe("admin");
      expect(result.current.canManageMembers).toBe(true);
    });
  });
});
