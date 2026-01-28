import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { secretsApi } from "../api/secrets-api";

export function useSecretVersions(secretId: number) {
  return useQuery({
    queryKey: ["secret", secretId, "versions"],
    queryFn: () => secretsApi.getVersions(secretId),
    enabled: !!secretId,
  });
}

export function useRollbackSecret(secretId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ version, reason }: { version: number; reason?: string }) =>
      secretsApi.rollback(secretId, version, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["secret", secretId] });
      queryClient.invalidateQueries({ queryKey: ["secret", secretId, "versions"] });
      queryClient.invalidateQueries({ queryKey: ["secrets"] });
    },
  });
}
