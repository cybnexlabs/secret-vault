import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { teamsApi } from "../api/teams-api";
import type { TeamCreate, TeamUpdate, TeamMemberCreate } from "../schemas";

export function useTeams() {
  return useQuery({
    queryKey: ["teams"],
    queryFn: () => teamsApi.list(),
  });
}

export function useTeam(id: number) {
  return useQuery({
    queryKey: ["team", id],
    queryFn: () => teamsApi.get(id),
    enabled: !!id,
  });
}

export function useTeamMembers(teamId: number) {
  return useQuery({
    queryKey: ["team", teamId, "members"],
    queryFn: () => teamsApi.getMembers(teamId),
    enabled: !!teamId,
  });
}

export function useTeamStats(teamId: number) {
  return useQuery({
    queryKey: ["team", teamId, "stats"],
    queryFn: () => teamsApi.getStats(teamId),
    enabled: !!teamId,
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TeamCreate) => teamsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams"] });
    },
  });
}

export function useUpdateTeam(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TeamUpdate) => teamsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      queryClient.invalidateQueries({ queryKey: ["team", id] });
    },
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => teamsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams"] });
    },
  });
}

export function useAddTeamMember(teamId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TeamMemberCreate) => teamsApi.addMember(teamId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", teamId, "members"] });
    },
  });
}

export function useRemoveTeamMember(teamId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: number) => teamsApi.removeMember(teamId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", teamId, "members"] });
    },
  });
}

export function useUpdateTeamMember(teamId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: string }) =>
      teamsApi.updateMember(teamId, userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", teamId, "members"] });
      queryClient.invalidateQueries({ queryKey: ["team", teamId] });
    },
  });
}
