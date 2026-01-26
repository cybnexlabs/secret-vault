import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TeamResponse, TeamWithMembers } from "@/features/teams/schemas";

interface TeamState {
  currentTeam: TeamWithMembers | null;
  teams: TeamResponse[];
  setCurrentTeam: (team: TeamWithMembers) => void;
  setTeams: (teams: TeamResponse[]) => void;
  clearTeams: () => void;
}

export const useTeamStore = create<TeamState>()(
  persist(
    (set) => ({
      currentTeam: null,
      teams: [],
      setCurrentTeam: (team) => set({ currentTeam: team }),
      setTeams: (teams) => set({ teams }),
      clearTeams: () => set({ currentTeam: null, teams: [] }),
    }),
    {
      name: "team-storage",
    }
  )
);
