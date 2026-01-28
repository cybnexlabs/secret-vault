import { useTeamStore } from "@/features/teams/stores/team-store";
import { useQuery } from "@tanstack/react-query";
import { secretsApi } from "../api/secrets-api";

export function useSecretLogs(params?: {
  secretId?: number;
  action?: string;
  userId?: number;
  startDate?: string;
  endDate?: string;
  skip?: number;
  limit?: number;
}) {
  const teamId = useTeamStore((s) => s.currentTeam?.id);

  return useQuery({
    queryKey: ["secret-logs", teamId, params],
    queryFn: () =>
      secretsApi.getLogs({
        team_id: teamId!,
        secret_id: params?.secretId,
        action: params?.action,
        user_id: params?.userId,
        start_date: params?.startDate,
        end_date: params?.endDate,
        skip: params?.skip,
        limit: params?.limit,
      }),
    enabled: !!teamId,
  });
}

export function useExportSecretLogs() {
  const teamId = useTeamStore((s) => s.currentTeam?.id);

  return {
    exportLogs: async (params?: {
      format?: "json" | "csv" | "siem";
      secretId?: number;
      action?: string;
      startDate?: string;
      endDate?: string;
      limit?: number;
    }) => {
      if (!teamId) throw new Error("No team selected");

      const response = await secretsApi.exportLogs({
        team_id: teamId,
        format: params?.format,
        secret_id: params?.secretId,
        action: params?.action,
        start_date: params?.startDate,
        end_date: params?.endDate,
        limit: params?.limit,
      });

      return response;
    },
  };
}

export function useVerifyHashChain() {
  const teamId = useTeamStore((s) => s.currentTeam?.id);

  return useQuery({
    queryKey: ["secret-logs", teamId, "verify-chain"],
    queryFn: () => secretsApi.verifyHashChain(teamId!),
    enabled: false, // Only run when explicitly refetched
  });
}
