import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Developer" | "Viewer";
  lastActive: string;
}

const mockMembers: TeamMember[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@acme.com",
    role: "Admin",
    lastActive: "2 hours ago",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@acme.com",
    role: "Developer",
    lastActive: "1 day ago",
  },
  {
    id: "3",
    name: "Mike Johnson",
    email: "mike@acme.com",
    role: "Developer",
    lastActive: "1 week ago",
  },
  {
    id: "4",
    name: "Sarah Williams",
    email: "sarah@acme.com",
    role: "Viewer",
    lastActive: "3 days ago",
  },
];

export function TeamDetailPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<TeamMember[]>(mockMembers);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamMember["role"]>("Developer");
  const [teamName, setTeamName] = useState("Acme Inc.");
  const [isEditingName, setIsEditingName] = useState(false);

  const handleInviteMember = () => {
    if (!inviteEmail.trim()) {
      toast.error("Please enter an email address");
      return;
    }
    toast.success(`Invitation sent to ${inviteEmail}`);
    setIsInviteModalOpen(false);
    setInviteEmail("");
    setInviteRole("Developer");
  };

  const handleRemoveMember = (memberId: string, memberName: string) => {
    setMembers(members.filter((m) => m.id !== memberId));
    toast.success(`${memberName} has been removed from the team`);
  };

  const handleRoleChange = (memberId: string, newRole: TeamMember["role"]) => {
    setMembers(members.map((m) => (m.id === memberId ? { ...m, role: newRole } : m)));
    toast.success("Role updated successfully");
  };

  const handleSaveTeamName = () => {
    setIsEditingName(false);
    toast.success("Team name updated");
  };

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
            <h2 className="text-2xl font-semibold">Team Management</h2>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              <Crown className="mr-1 h-3 w-3" />
              Pro Plan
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
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  disabled={!isEditingName}
                />
                {isEditingName ? (
                  <Button onClick={handleSaveTeamName}>Save</Button>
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
          <Button variant="outline">
            <CreditCard className="mr-2 h-4 w-4" />
            Manage Billing
          </Button>
        </div>

        <div className="border-border grid grid-cols-3 gap-4 border-t pt-4">
          <div>
            <div className="text-2xl font-semibold">4</div>
            <div className="text-muted-foreground text-sm">Team Members</div>
            <div className="text-muted-foreground mt-1 text-xs">of 10 included</div>
          </div>
          <div>
            <div className="text-2xl font-semibold">127</div>
            <div className="text-muted-foreground text-sm">Secrets</div>
            <div className="text-muted-foreground mt-1 text-xs">of unlimited</div>
          </div>
          <div>
            <div className="text-2xl font-semibold">2.4k</div>
            <div className="text-muted-foreground text-sm">API Requests</div>
            <div className="text-muted-foreground mt-1 text-xs">this month</div>
          </div>
        </div>

        <div className="border-border border-t pt-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Pro Plan</div>
              <div className="text-muted-foreground text-sm">
                $49/month • Next billing: Feb 15, 2026
              </div>
            </div>
            <Button variant="outline">Upgrade to Enterprise</Button>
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
                <TableHead>Last Active</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {member.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{member.name}</div>
                        <div className="text-muted-foreground text-sm">{member.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={member.role}
                      onValueChange={(value) =>
                        handleRoleChange(member.id, value as TeamMember["role"])
                      }
                    >
                      <SelectTrigger className="w-[140px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="Developer">Developer</SelectItem>
                        <SelectItem value="Viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{member.lastActive}</TableCell>
                  <TableCell>
                    {member.role !== "Admin" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveMember(member.id, member.name)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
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
        <Button variant="destructive" className="mt-4">
          Delete Team
        </Button>
      </div>

      {/* Invite Modal */}
      <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>Send an invitation to join your team</DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Email Address</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="colleague@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-role">Role</Label>
              <Select
                value={inviteRole}
                onValueChange={(value) => setInviteRole(value as TeamMember["role"])}
              >
                <SelectTrigger id="invite-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">
                    <div>
                      <div className="font-medium">Admin</div>
                      <div className="text-muted-foreground text-xs">
                        Full access to all features
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="Developer">
                    <div>
                      <div className="font-medium">Developer</div>
                      <div className="text-muted-foreground text-xs">Create and manage secrets</div>
                    </div>
                  </SelectItem>
                  <SelectItem value="Viewer">
                    <div>
                      <div className="font-medium">Viewer</div>
                      <div className="text-muted-foreground text-xs">Read-only access</div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={() => setIsInviteModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleInviteMember}>Send Invitation</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
