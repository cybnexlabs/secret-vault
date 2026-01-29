import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

export const auditApi = {
  list: (params?: { team_id?: number; user_id?: number; action?: string; limit?: number }) =>
    apiClient.get(API_ENDPOINTS.AUDIT_LOGS, { params }),
};
