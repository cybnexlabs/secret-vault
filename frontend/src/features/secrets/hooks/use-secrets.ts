import { useTeamStore } from "@/features/teams/stores/team-store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { secretsApi } from "../api/secrets-api";
import type { SecretCreate, SecretUpdate } from "../schemas";

export function useSecrets() {
  const teamId = useTeamStore((s) => s.currentTeam?.id);

  return useQuery({
    queryKey: ["secrets", teamId],
    queryFn: () => {
      if (!teamId) throw new Error("Team ID is required");
      return secretsApi.list({ team_id: teamId });
    },
    enabled: !!teamId,
  });
}

export function useSecretStats(teamId?: number) {
  return useQuery({
    queryKey: ["secret-stats", teamId],
    queryFn: () => secretsApi.getStats(teamId!),
    enabled: !!teamId,
  });
}

export function useSecret(id: number) {
  return useQuery({
    queryKey: ["secret", id],
    queryFn: () => secretsApi.get(id),
    enabled: !!id,
  });
}

export function useCreateSecret() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SecretCreate) => secretsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["secrets"] });
      queryClient.invalidateQueries({ queryKey: ["secret-stats"] });
    },
  });
}

export function useUpdateSecret(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SecretUpdate) => secretsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["secrets"] });
      queryClient.invalidateQueries({ queryKey: ["secret", id] });
    },
  });
}

export function useDeleteSecret() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => secretsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["secrets"] });
      queryClient.invalidateQueries({ queryKey: ["secret-stats"] });
    },
  });
}

export function useRotateSecret(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newValue: string) => secretsApi.rotate(id, newValue),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["secret", id] });
      queryClient.invalidateQueries({ queryKey: ["secrets"] });
    },
  });
}
