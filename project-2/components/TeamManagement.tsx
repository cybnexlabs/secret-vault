import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Avatar, AvatarFallback } from './ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { UserPlus, X, CreditCard, Crown, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface TeamManagementProps {
  onNavigate: (page: 'dashboard' | 'secret-detail' | 'teams' | 'audit-logs' | 'settings') => void;
  onLogout: () => void;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Developer' | 'Viewer';
  lastActive: string;
}

const mockMembers: TeamMember[] = [
  { id: '1', name: 'John Doe', email: 'john@acme.com', role: 'Admin', lastActive: '2 hours ago' },
  { id: '2', name: 'Jane Smith', email: 'jane@acme.com', role: 'Developer', lastActive: '1 day ago' },
  { id: '3', name: 'Mike Johnson', email: 'mike@acme.com', role: 'Developer', lastActive: '1 week ago' },
  { id: '4', name: 'Sarah Williams', email: 'sarah@acme.com', role: 'Viewer', lastActive: '3 days ago' },
];

export default function TeamManagement({ onNavigate, onLogout }: TeamManagementProps) {
  const [members, setMembers] = useState<TeamMember[]>(mockMembers);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('Developer');
  const [teamName, setTeamName] = useState('Acme Inc.');
  const [isEditingName, setIsEditingName] = useState(false);

  const handleInviteMember = () => {
    toast.success(`Invitation sent to ${inviteEmail}`);
    setIsInviteModalOpen(false);
    setInviteEmail('');
    setInviteRole('Developer');
  };

  const handleRemoveMember = (memberId: string, memberName: string) => {
    setMembers(members.filter(m => m.id !== memberId));
    toast.success(`${memberName} has been removed from the team`);
  };

  const handleRoleChange = (memberId: string, newRole: TeamMember['role']) => {
    setMembers(members.map(m => m.id === memberId ? { ...m, role: newRole } : m));
    toast.success('Role updated successfully');
  };

  const handleSaveTeamName = () => {
    setIsEditingName(false);
    toast.success('Team name updated');
  };

  return (
    <DashboardLayout currentPage="teams" onNavigate={onNavigate} onLogout={onLogout}>
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold">Team Management</h2>
              <Badge className="bg-primary/10 text-primary border-primary/20">
                <Crown className="w-3 h-3 mr-1" />
                Pro Plan
              </Badge>
            </div>
            <Button onClick={() => setIsInviteModalOpen(true)} className="w-full sm:w-auto">
              <UserPlus className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 space-y-6">
        {/* Team Settings */}
        <div className="rounded-lg border border-border bg-card p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-4">Team Settings</h3>
            <div className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="team-name">Team Name</Label>
                <div className="flex gap-2">
                  <Input
                    id="team-name"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    disabled={!isEditingName}
                    className="bg-input-background"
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
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold mb-2">Billing & Usage</h3>
              <p className="text-sm text-muted-foreground">
                Manage your subscription and view usage statistics
              </p>
            </div>
            <Button variant="outline">
              <CreditCard className="mr-2 h-4 w-4" />
              Manage Billing
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
            <div>
              <div className="text-2xl font-semibold">4</div>
              <div className="text-sm text-muted-foreground">Team Members</div>
              <div className="text-xs text-muted-foreground mt-1">of 10 included</div>
            </div>
            <div>
              <div className="text-2xl font-semibold">127</div>
              <div className="text-sm text-muted-foreground">Secrets</div>
              <div className="text-xs text-muted-foreground mt-1">of unlimited</div>
            </div>
            <div>
              <div className="text-2xl font-semibold">2.4k</div>
              <div className="text-sm text-muted-foreground">API Requests</div>
              <div className="text-xs text-muted-foreground mt-1">this month</div>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Pro Plan</div>
                <div className="text-sm text-muted-foreground">$49/month • Next billing: Feb 15, 2026</div>
              </div>
              <Button variant="outline">Upgrade to Enterprise</Button>
            </div>
          </div>
        </div>

        {/* Members Table */}
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold">Team Members</h3>
            <p className="text-sm text-muted-foreground">
              Manage your team members and their access levels
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card overflow-hidden">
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
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{member.name}</div>
                          <div className="text-sm text-muted-foreground">{member.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={member.role}
                        onValueChange={(value) => handleRoleChange(member.id, value as TeamMember['role'])}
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
                      {member.role !== 'Admin' && (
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
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-destructive">Danger Zone</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Once you delete a team, there is no going back. Please be certain.
              </p>
            </div>
          </div>
          <Button variant="destructive" className="mt-4">
            Delete Team
          </Button>
        </div>
      </div>

      {/* Invite Modal */}
      <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send an invitation to join your team
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Email Address</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="colleague@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="bg-input-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-role">Role</Label>
              <Select value={inviteRole} onValueChange={(value) => setInviteRole(value as TeamMember['role'])}>
                <SelectTrigger id="invite-role" className="bg-input-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">
                    <div>
                      <div className="font-medium">Admin</div>
                      <div className="text-xs text-muted-foreground">Full access to all features</div>
                    </div>
                  </SelectItem>
                  <SelectItem value="Developer">
                    <div>
                      <div className="font-medium">Developer</div>
                      <div className="text-xs text-muted-foreground">Create and manage secrets</div>
                    </div>
                  </SelectItem>
                  <SelectItem value="Viewer">
                    <div>
                      <div className="font-medium">Viewer</div>
                      <div className="text-xs text-muted-foreground">Read-only access</div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={() => setIsInviteModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleInviteMember}>
                Send Invitation
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}