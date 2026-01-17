import { useQuery } from "@tanstack/react-query";
import { auditApi } from "../api/audit_api";

interface UseAuditLogsParams {
  teamId?: number;
  userId?: number;
  action?: string;
}

export function useAuditLogs(params?: UseAuditLogsParams) {
  return useQuery({
    queryKey: ["audit-logs", params],
    queryFn: () =>
      auditApi.list({
        team_id: params?.teamId,
        user_id: params?.userId,
        action: params?.action,
      }),
  });
}
