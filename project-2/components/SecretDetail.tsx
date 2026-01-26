import React, { useState, useEffect } from 'react';
import DashboardLayout from './DashboardLayout';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Edit, Copy, RotateCw, Trash2, Eye, EyeOff, ChevronLeft, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';

interface SecretDetailProps {
  secretId: string;
  onNavigate: (page: 'dashboard' | 'secret-detail' | 'teams' | 'audit-logs' | 'settings') => void;
  onLogout: () => void;
}

const mockAccessLogs = [
  { id: '1', user: 'John Doe', action: 'Viewed', timestamp: '2 hours ago', ip: '192.168.1.1' },
  { id: '2', user: 'Jane Smith', action: 'Rotated', timestamp: '1 day ago', ip: '192.168.1.2' },
  { id: '3', user: 'John Doe', action: 'Updated', timestamp: '3 days ago', ip: '192.168.1.1' },
  { id: '4', user: 'Mike Johnson', action: 'Viewed', timestamp: '1 week ago', ip: '192.168.1.3' },
];

const mockTeamMembers = [
  { id: '1', name: 'John Doe', email: 'john@acme.com', role: 'Admin', lastActive: '2 hours ago' },
  { id: '2', name: 'Jane Smith', email: 'jane@acme.com', role: 'Developer', lastActive: '1 day ago' },
  { id: '3', name: 'Mike Johnson', email: 'mike@acme.com', role: 'Viewer', lastActive: '1 week ago' },
];

export default function SecretDetail({ secretId, onNavigate, onLogout }: SecretDetailProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [autoHideTimer, setAutoHideTimer] = useState<NodeJS.Timeout | null>(null);

  const secretValue = 'sk_live_51JxK2qL4F5G6H7I8J9K0L1M2N3O4P5Q6R7S8T9';

  useEffect(() => {
    if (isRevealed) {
      const timer = setTimeout(() => {
        setIsRevealed(false);
        toast.info('Secret value hidden automatically');
      }, 10000);
      setAutoHideTimer(timer);
    }
    return () => {
      if (autoHideTimer) clearTimeout(autoHideTimer);
    };
  }, [isRevealed]);

  const handleReveal = () => {
    setIsRevealed(!isRevealed);
    if (!isRevealed) {
      toast.success('Secret revealed - will auto-hide in 10 seconds');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(secretValue);
    toast.success('Secret copied to clipboard!', {
      duration: 2000,
    });
  };

  const handleRotate = () => {
    toast.success('Secret has been rotated successfully');
  };

  const getActionBadge = (action: string) => {
    const colors: Record<string, string> = {
      Viewed: 'bg-blue-500/10 text-blue-500',
      Rotated: 'bg-accent/10 text-accent',
      Updated: 'bg-yellow-500/10 text-yellow-500',
      Created: 'bg-primary/10 text-primary',
    };
    return (
      <Badge className={`${colors[action] || ''} border-0`}>
        {action}
      </Badge>
    );
  };

  return (
    <DashboardLayout currentPage="secret-detail" onNavigate={onNavigate} onLogout={onLogout}>
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="px-4 sm:px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('dashboard')}
            className="mb-4"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Secrets
          </Button>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold">GitHub API Key</h2>
              <Badge variant="secondary">API Key</Badge>
              <Badge className="bg-accent text-accent-foreground">Active</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm">
                <Edit className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRotate}>
                <RotateCw className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Rotate</span>
              </Button>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Delete</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="access-log">Access Log</TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Secret Value */}
            <div className="rounded-lg border border-border bg-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Secret Value</h3>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={handleReveal}>
                    {isRevealed ? (
                      <>
                        <EyeOff className="mr-2 h-4 w-4" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="mr-2 h-4 w-4" />
                        Reveal
                      </>
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleCopy}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </Button>
                </div>
              </div>
              <div className="relative">
                <code className={`block font-mono text-sm p-4 rounded-md bg-input-background ${isRevealed ? '' : 'blur-sm select-none'}`}>
                  {secretValue}
                </code>
                {!isRevealed && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Button onClick={handleReveal} size="sm">
                      Click to reveal
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-card p-6">
                <h3 className="font-semibold mb-4">Metadata</h3>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm text-muted-foreground">Created</dt>
                    <dd className="text-sm font-medium">January 15, 2026</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Last Modified</dt>
                    <dd className="text-sm font-medium">2 days ago</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Last Rotated</dt>
                    <dd className="text-sm font-medium">2 days ago</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Team</dt>
                    <dd className="text-sm font-medium">Acme Inc.</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-border bg-card p-6">
                <h3 className="font-semibold mb-4">Expiration</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Time until rotation</span>
                      <span className="font-medium">88 days</span>
                    </div>
                    <Progress value={75} className="h-2" />
                  </div>
                  <div className="pt-3 border-t border-border">
                    <dt className="text-sm text-muted-foreground">Next Rotation</dt>
                    <dd className="text-sm font-medium">April 23, 2026</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Auto-rotate</dt>
                    <dd className="text-sm font-medium">Every 90 days</dd>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Access Log Tab */}
          <TabsContent value="access-log" className="mt-6">
            <div className="rounded-lg border border-border bg-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockAccessLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">{log.user}</TableCell>
                      <TableCell>{getActionBadge(log.action)}</TableCell>
                      <TableCell className="text-muted-foreground">{log.timestamp}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{log.ip}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">Details</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Permissions Tab */}
          <TabsContent value="permissions" className="mt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Team Members</h3>
                  <p className="text-sm text-muted-foreground">
                    Manage who can access this secret
                  </p>
                </div>
                <Button>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Member
                </Button>
              </div>

              <div className="rounded-lg border border-border bg-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockTeamMembers.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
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
                          <Badge variant={member.role === 'Admin' ? 'default' : 'secondary'}>
                            {member.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{member.lastActive}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <X className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}