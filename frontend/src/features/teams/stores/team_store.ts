import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TeamResponse } from "@/features/teams/schemas";

interface TeamState {
  currentTeam: TeamResponse | null;
  teams: TeamResponse[];
  setCurrentTeam: (team: TeamResponse) => void;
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
