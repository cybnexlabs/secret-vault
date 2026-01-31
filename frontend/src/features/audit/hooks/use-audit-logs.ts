import { useQuery } from "@tanstack/react-query";
import { auditApi } from "../api/audit-api";

interface UseAuditLogsParams {
  teamId?: number;
  userId?: number;
  action?: string;
  sortOrder?: string;
  fromDate?: string;
  toDate?: string;
  skip?: number;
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
        sort_order: params?.sortOrder,
        from_date: params?.fromDate,
        to_date: params?.toDate,
        skip: params?.skip,
        limit: params?.limit,
      }),
  });
}
