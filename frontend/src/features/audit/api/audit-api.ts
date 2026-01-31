import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { AuditLogListResponseSchema } from "@/features/audit/schemas/audit-log";

export const auditApi = {
  list: async (params?: {
    team_id?: number;
    user_id?: number;
    action?: string;
    sort_order?: string;
    from_date?: string;
    to_date?: string;
    skip?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get(API_ENDPOINTS.AUDIT_LOGS, { params });
    return AuditLogListResponseSchema.parse(response.data);
  },
};
