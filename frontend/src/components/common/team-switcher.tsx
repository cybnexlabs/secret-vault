import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTeamStore } from "@/features/teams/stores/team-store";
import { useTeams } from "@/features/teams/hooks/use-teams";
import { teamsApi } from "@/features/teams/api/teams-api";
import type { TeamResponse } from "@/features/teams/schemas";
import { cn } from "@/lib/utils";
import { ChevronsUpDown } from "lucide-react";

interface TeamSwitcherProps {
  collapsed?: boolean;
}

export function TeamSwitcher({ collapsed = false }: TeamSwitcherProps) {
  const { currentTeam, setCurrentTeam } = useTeamStore();
  const { data: teamsData } = useTeams();
  const teams = teamsData?.data || [];

  const handleTeamChange = async (teamId: number) => {
    const fullTeam = await teamsApi.get(teamId);
    setCurrentTeam(fullTeam);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className={cn("w-full justify-between", collapsed && "w-10 px-0")}
        >
          {!collapsed && <span className="truncate">{currentTeam?.name || "Select Team"}</span>}
          <ChevronsUpDown className={cn("h-4 w-4 shrink-0", collapsed && "mx-auto")} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {teams.length === 0 ? (
          <DropdownMenuItem disabled>No teams available</DropdownMenuItem>
        ) : (
          teams.map((team: TeamResponse) => (
            <DropdownMenuItem key={team.id} onClick={() => handleTeamChange(team.id)}>
              {team.name}
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
