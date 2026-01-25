import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Users, Plus, Crown, ArrowRight } from "lucide-react";
import { toast } from "sonner";

interface Team {
  id: string;
  name: string;
  memberCount: number;
  secretCount: number;
  plan: "Free" | "Pro" | "Enterprise";
}

const mockTeams: Team[] = [
  {
    id: "1",
    name: "Acme Inc.",
    memberCount: 4,
    secretCount: 127,
    plan: "Pro",
  },
  {
    id: "2",
    name: "Personal",
    memberCount: 1,
    secretCount: 12,
    plan: "Free",
  },
];

export function TeamsListPage() {
  const navigate = useNavigate();
  const [teams] = useState<Team[]>(mockTeams);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");

  const handleCreateTeam = () => {
    if (!newTeamName.trim()) {
      toast.error("Please enter a team name");
      return;
    }
    toast.success(`Team "${newTeamName}" created successfully`);
    setIsCreateModalOpen(false);
    setNewTeamName("");
  };

  const getPlanBadge = (plan: Team["plan"]) => {
    switch (plan) {
      case "Enterprise":
        return (
          <Badge className="border-purple-500/20 bg-purple-500/10 text-purple-500">
            <Crown className="mr-1 h-3 w-3" />
            Enterprise
          </Badge>
        );
      case "Pro":
        return (
          <Badge className="bg-primary/10 text-primary border-primary/20">
            <Crown className="mr-1 h-3 w-3" />
            Pro
          </Badge>
        );
      default:
        return <Badge variant="secondary">Free</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Teams</h1>
          <p className="text-muted-foreground text-sm">
            Manage your teams and collaborate with others
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Team
        </Button>
      </div>

      {/* Teams Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <Card
            key={team.id}
            className="hover:border-primary cursor-pointer transition-colors"
            onClick={() => navigate(`/teams/${team.id}`)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {team.name}
                </CardTitle>
                {getPlanBadge(team.plan)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl font-bold">{team.memberCount}</div>
                  <div className="text-muted-foreground text-sm">Members</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{team.secretCount}</div>
                  <div className="text-muted-foreground text-sm">Secrets</div>
                </div>
              </div>
              <Button
                variant="ghost"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/teams/${team.id}`);
                }}
              >
                Manage Team
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Team Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Team</DialogTitle>
            <DialogDescription>Create a new team to collaborate with others</DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="team-name">Team Name</Label>
              <Input
                id="team-name"
                placeholder="e.g., My Company"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateTeam}>Create Team</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
