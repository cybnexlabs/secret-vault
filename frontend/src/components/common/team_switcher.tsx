import { ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTeamStore } from "@/features/teams/stores/team_store";
import { cn } from "@/lib/utils";

interface TeamSwitcherProps {
  collapsed?: boolean;
}

export function TeamSwitcher({ collapsed = false }: TeamSwitcherProps) {
  const { currentTeam, teams, setCurrentTeam } = useTeamStore();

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
          teams.map((team) => (
            <DropdownMenuItem key={team.id} onClick={() => setCurrentTeam(team)}>
              {team.name}
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
