import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { secretsApi } from "../api/secrets-api";
import type { DisplaySecret } from "../table/types";
import type { SecretResponse } from "../schemas";

interface UseInfiniteSecretsParams {
  teamId?: number;
  search?: string;
  keyType?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

const LIMIT = 20;

export function useInfiniteSecrets({
  teamId,
  search,
  keyType,
  status,
  sortBy = "created_at",
  sortOrder = "desc",
}: UseInfiniteSecretsParams) {
  return useInfiniteQuery({
    queryKey: ["secrets", "infinite", teamId, search, keyType, status, sortBy, sortOrder],
    queryFn: async ({ pageParam = 0 }) => {
      if (!teamId) throw new Error("Team ID is required");

      return secretsApi.list({
        team_id: teamId,
        skip: pageParam,
        limit: LIMIT,
        search,
        key_type: keyType,
        status,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
    },
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce((sum, page) => sum + page.data.length, 0);
      return loadedCount < lastPage.total ? loadedCount : undefined;
    },
    initialPageParam: 0,
    enabled: !!teamId,
    placeholderData: keepPreviousData,
    select: (data) => {
      // Flatten pages and transform to DisplaySecret
      const secrets: DisplaySecret[] = data.pages.flatMap((page) =>
        page.data.map((secret: SecretResponse) => ({
          id: secret.id,
          name: secret.name,
          key_type: secret.key_type,
          last_rotated_at: secret.last_rotated_at,
          created_at: secret.created_at,
          expires_at: secret.expires_at,
          expires_in_days: secret.expires_in_days,
          status: secret.status,
        }))
      );

      const total = data.pages[0]?.total ?? 0;

      return { secrets, total };
    },
  });
}
