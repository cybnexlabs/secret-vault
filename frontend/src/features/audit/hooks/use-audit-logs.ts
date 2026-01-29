import { useQuery } from "@tanstack/react-query";
import { auditApi } from "../api/audit-api";

interface UseAuditLogsParams {
  teamId?: number;
  userId?: number;
  action?: string;
  limit?: number;
}

export function useAuditLogs(params?: UseAuditLogsParams) {
  return useQuery({
    queryKey: ["audit-logs", params],
    queryFn: () =>
      auditApi.list({
        team_id: params?.teamId,
        user_id: params?.userId,
        action: params?.action,
        limit: params?.limit,
      }),
  });
}
