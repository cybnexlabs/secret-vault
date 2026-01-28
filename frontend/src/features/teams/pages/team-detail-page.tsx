import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserPlus, X, CreditCard, Crown, AlertTriangle, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/router/routes";
import {
  useTeam,
  useTeamMembers,
  useTeamStats,
  useUpdateTeam,
  useDeleteTeam,
  useAddTeamMember,
  useRemoveTeamMember,
  useUpdateTeamMember,
} from "@/features/teams/hooks/use-teams";
import type { TeamMemberResponse } from "@/features/teams/schemas/team";
import { ErrorAlert } from "@/components/common/error-alert";
import { parseApiError } from "@/lib/error-helpers";

export function TeamDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const teamId = Number(id);

  const { data: teamData, isLoading: teamLoading, error: teamError } = useTeam(teamId);
  const {
    data: membersData,
    isLoading: membersLoading,
    error: membersError,
  } = useTeamMembers(teamId);
  const { data: statsData, isLoading: statsLoading } = useTeamStats(teamId);
  const updateTeamMutation = useUpdateTeam(teamId);
  const deleteTeamMutation = useDeleteTeam();
  const addMemberMutation = useAddTeamMember(teamId);
  const removeMemberMutation = useRemoveTeamMember(teamId);
  const updateMemberMutation = useUpdateTeamMember(teamId);

  const team = teamData;
  const members = membersData?.data || [];

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [inviteUserId, setInviteUserId] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "developer" | "viewer">("developer");
  const [teamName, setTeamName] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);

  // Use team name from API or local state
  const displayTeamName = teamName || team?.name || "";

  const handleInviteMember = () => {
    if (!inviteUserId.trim()) {
      toast.error("Please enter a user ID");
      return;
    }

    addMemberMutation.mutate(
      { user_id: Number(inviteUserId), role: inviteRole },
      {
        onSuccess: () => {
          toast.success("Member invited successfully");
          setIsInviteModalOpen(false);
          setInviteUserId("");
          setInviteRole("developer");
        },
        onError: (error) => {
          toast.error(parseApiError(error));
        },
      }
    );
  };

  const handleRemoveMember = (userId: number) => {
    removeMemberMutation.mutate(userId, {
      onSuccess: () => {
        toast.success("Member removed from the team");
      },
      onError: (error) => {
        toast.error(parseApiError(error));
      },
    });
  };

  const handleRoleChange = (userId: number, newRole: string) => {
    updateMemberMutation.mutate(
      { userId, role: newRole },
      {
        onSuccess: () => {
          toast.success("Member role updated");
        },
        onError: (error) => {
          toast.error(parseApiError(error));
        },
      }
    );
  };

  const handleDeleteTeam = () => {
    deleteTeamMutation.mutate(teamId, {
      onSuccess: () => {
        toast.success("Team deleted successfully");
        navigate(ROUTES.TEAMS);
      },
      onError: (error) => {
        toast.error(parseApiError(error));
        setIsDeleteModalOpen(false);
      },
    });
  };

  const handleSaveTeamName = () => {
    if (!teamName.trim()) {
      toast.error("Team name cannot be empty");
      return;
    }

    updateTeamMutation.mutate(
      { name: teamName },
      {
        onSuccess: () => {
          setIsEditingName(false);
          toast.success("Team name updated");
        },
        onError: (error) => {
          toast.error(parseApiError(error));
        },
      }
    );
  };

  // Loading state
  if (teamLoading || membersLoading) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.TEAMS)} className="mb-4">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Teams
        </Button>
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  // Error state
  if (teamError || membersError) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.TEAMS)} className="mb-4">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Teams
        </Button>
        <ErrorAlert error={teamError || membersError} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.TEAMS)} className="mb-4">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Teams
        </Button>
        <div className="py-16 text-center">
          <p className="text-muted-foreground">Team not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.TEAMS)} className="mb-4">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Teams
        </Button>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold">{team.name}</h2>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              <Crown className="mr-1 h-3 w-3" />
              Free Plan
            </Badge>
          </div>
          <Button onClick={() => setIsInviteModalOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Invite Member
          </Button>
        </div>
      </div>

      {/* Team Settings */}
      <div className="border-border bg-card space-y-6 rounded-lg border p-6">
        <div>
          <h3 className="mb-4 font-semibold">Team Settings</h3>
          <div className="max-w-md space-y-4">
            <div className="space-y-2">
              <Label htmlFor="team-name">Team Name</Label>
              <div className="flex gap-2">
                <Input
                  id="team-name"
                  value={displayTeamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  disabled={!isEditingName || updateTeamMutation.isPending}
                />
                {isEditingName ? (
                  <Button onClick={handleSaveTeamName} disabled={updateTeamMutation.isPending}>
                    {updateTeamMutation.isPending ? "Saving..." : "Save"}
                  </Button>
                ) : (
                  <Button variant="secondary" onClick={() => setIsEditingName(true)}>
                    Edit
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Billing Card */}
      <div className="border-border bg-card space-y-4 rounded-lg border p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="mb-2 font-semibold">Billing & Usage</h3>
            <p className="text-muted-foreground text-sm">
              Manage your subscription and view usage statistics
            </p>
          </div>
          <Button variant="outline" disabled>
            <CreditCard className="mr-2 h-4 w-4" />
            Coming Soon
          </Button>
        </div>

        <div className="border-border grid grid-cols-1 gap-4 border-t pt-4 sm:grid-cols-3">
          <div>
            <div className="text-2xl font-semibold">
              {statsLoading ? "..." : (statsData?.members_count ?? members.length)}
            </div>
            <div className="text-muted-foreground text-sm">Team Members</div>
          </div>
          <div>
            <div className="text-2xl font-semibold">
              {statsLoading ? "..." : (statsData?.secrets_count ?? "-")}
            </div>
            <div className="text-muted-foreground text-sm">Secrets</div>
          </div>
          <div>
            <div className="text-2xl font-semibold">
              {statsLoading ? "..." : (statsData?.api_requests_count ?? "-")}
            </div>
            <div className="text-muted-foreground text-sm">API Requests</div>
          </div>
        </div>
      </div>

      {/* Members Table */}
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold">Team Members</h3>
          <p className="text-muted-foreground text-sm">
            Manage your team members and their access levels
          </p>
        </div>

        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground py-8 text-center">
                    No members yet. Invite someone to get started.
                  </TableCell>
                </TableRow>
              ) : (
                members.map((member: TeamMemberResponse) => {
                  const userName = member.user?.email || `User ${member.user_id}`;
                  const userInitials = userName
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {userInitials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{userName}</div>
                            <div className="text-muted-foreground text-sm">
                              {member.user?.email || `ID: ${member.user_id}`}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={member.role}
                          onValueChange={(value) => handleRoleChange(member.user_id, value)}
                          disabled={updateMemberMutation.isPending}
                        >
                          <SelectTrigger className="w-[140px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="developer">Developer</SelectItem>
                            <SelectItem value="viewer">Viewer</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(member.joined_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {member.role !== "admin" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveMember(member.user_id)}
                            disabled={removeMemberMutation.isPending}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="border-destructive/50 bg-destructive/5 space-y-4 rounded-lg border p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-destructive mt-0.5 h-5 w-5" />
          <div className="flex-1">
            <h3 className="text-destructive font-semibold">Danger Zone</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Once you delete a team, there is no going back. Please be certain.
            </p>
          </div>
        </div>
        <Button variant="destructive" className="mt-4" onClick={() => setIsDeleteModalOpen(true)}>
          Delete Team
        </Button>
      </div>

      {/* Invite Modal */}
      <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>Enter the user ID to invite them to your team</DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-userid">User ID</Label>
              <Input
                id="invite-userid"
                type="number"
                placeholder="123"
                value={inviteUserId}
                onChange={(e) => setInviteUserId(e.target.value)}
              />
              <p className="text-muted-foreground text-xs">
                Note: Email invitations coming soon. For now, enter the user's ID.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-role">Role</Label>
              <Select
                value={inviteRole}
                onValueChange={(value) => setInviteRole(value as "admin" | "developer" | "viewer")}
              >
                <SelectTrigger id="invite-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">
                    <div>
                      <div className="font-medium">Admin</div>
                      <div className="text-muted-foreground text-xs">
                        Full access to all features
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="developer">
                    <div>
                      <div className="font-medium">Developer</div>
                      <div className="text-muted-foreground text-xs">Create and manage secrets</div>
                    </div>
                  </SelectItem>
                  <SelectItem value="viewer">
                    <div>
                      <div className="font-medium">Viewer</div>
                      <div className="text-muted-foreground text-xs">Read-only access</div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="ghost"
                onClick={() => setIsInviteModalOpen(false)}
                disabled={addMemberMutation.isPending}
              >
                Cancel
              </Button>
              <Button onClick={handleInviteMember} disabled={addMemberMutation.isPending}>
                {addMemberMutation.isPending ? "Inviting..." : "Send Invitation"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Team</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this team? This action cannot be undone. All team
              members, secrets, and data will be permanently deleted.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="ghost"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={deleteTeamMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteTeam}
              disabled={deleteTeamMutation.isPending}
            >
              {deleteTeamMutation.isPending ? "Deleting..." : "Delete Team"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
