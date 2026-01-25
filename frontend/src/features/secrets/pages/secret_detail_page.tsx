import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Edit, Copy, RotateCw, Trash2, Eye, EyeOff, ChevronLeft, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/router/routes";

const mockAccessLogs = [
  {
    id: "1",
    user: "John Doe",
    action: "Viewed",
    timestamp: "2 hours ago",
    ip: "192.168.1.1",
  },
  {
    id: "2",
    user: "Jane Smith",
    action: "Rotated",
    timestamp: "1 day ago",
    ip: "192.168.1.2",
  },
  {
    id: "3",
    user: "John Doe",
    action: "Updated",
    timestamp: "3 days ago",
    ip: "192.168.1.1",
  },
  {
    id: "4",
    user: "Mike Johnson",
    action: "Viewed",
    timestamp: "1 week ago",
    ip: "192.168.1.3",
  },
];

const mockTeamMembers = [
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
    role: "Viewer",
    lastActive: "1 week ago",
  },
];

export function SecretDetailPage() {
  const navigate = useNavigate();
  const [isRevealed, setIsRevealed] = useState(false);

  const secretValue = "sk_live_TEST1234567890abcdef";

  useEffect(() => {
    if (isRevealed) {
      const timer = setTimeout(() => {
        setIsRevealed(false);
        toast.info("Secret value hidden automatically");
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [isRevealed]);

  const handleReveal = () => {
    setIsRevealed(!isRevealed);
    if (!isRevealed) {
      toast.success("Secret revealed - will auto-hide in 10 seconds");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(secretValue);
    toast.success("Secret copied to clipboard!", {
      duration: 2000,
    });
  };

  const handleRotate = () => {
    toast.success("Secret has been rotated successfully");
  };

  const getActionBadge = (action: string) => {
    const colors: Record<string, string> = {
      Viewed: "bg-blue-500/10 text-blue-500",
      Rotated: "bg-accent/10 text-accent",
      Updated: "bg-yellow-500/10 text-yellow-500",
      Created: "bg-primary/10 text-primary",
    };
    return <Badge className={`${colors[action] || ""} border-0`}>{action}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-border bg-card/50 rounded-lg border-b pb-4">
        <div className="px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(ROUTES.SECRETS)}
            className="mb-4"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Secrets
          </Button>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-semibold">GitHub API Key</h2>
              <Badge variant="secondary">API Key</Badge>
              <Badge className="bg-accent text-accent-foreground">Active</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRotate}>
                <RotateCw className="mr-2 h-4 w-4" />
                Rotate
              </Button>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="access-log">Access Log</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6 space-y-6">
          {/* Secret Value */}
          <div className="border-border bg-card space-y-4 rounded-lg border p-6">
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
              <code
                className={`bg-muted block rounded-md p-4 font-mono text-sm ${
                  isRevealed ? "" : "blur-sm select-none"
                }`}
              >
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
            <div className="border-border bg-card rounded-lg border p-6">
              <h3 className="mb-4 font-semibold">Metadata</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-muted-foreground text-sm">Created</dt>
                  <dd className="text-sm font-medium">January 15, 2026</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Last Modified</dt>
                  <dd className="text-sm font-medium">2 days ago</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Last Rotated</dt>
                  <dd className="text-sm font-medium">2 days ago</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Team</dt>
                  <dd className="text-sm font-medium">Acme Inc.</dd>
                </div>
              </dl>
            </div>

            <div className="border-border bg-card rounded-lg border p-6">
              <h3 className="mb-4 font-semibold">Expiration</h3>
              <div className="space-y-3">
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-muted-foreground">Time until rotation</span>
                    <span className="font-medium">88 days</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div className="border-border border-t pt-3">
                  <dt className="text-muted-foreground text-sm">Next Rotation</dt>
                  <dd className="text-sm font-medium">April 23, 2026</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Auto-rotate</dt>
                  <dd className="text-sm font-medium">Every 90 days</dd>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Access Log Tab */}
        <TabsContent value="access-log" className="mt-6">
          <div className="border-border bg-card overflow-hidden rounded-lg border">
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
                    <TableCell className="text-muted-foreground font-mono text-sm">
                      {log.ip}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        Details
                      </Button>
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
                <p className="text-muted-foreground text-sm">Manage who can access this secret</p>
              </div>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Add Member
              </Button>
            </div>

            <div className="border-border bg-card overflow-hidden rounded-lg border">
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
                        <Badge variant={member.role === "Admin" ? "default" : "secondary"}>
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
  );
}
