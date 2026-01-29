import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Key, Users, Activity, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { ROUTES } from "@/router/routes";
import { useSecrets } from "@/features/secrets/hooks/use-secrets";
import { useTeams } from "@/features/teams/hooks/use-teams";
import { useAuditLogs } from "@/features/audit/hooks/use-audit-logs";
import { useTeamStore } from "@/features/teams/stores/team-store";
import { formatDistanceToNow } from "date-fns";

export function DashboardPage() {
  const navigate = useNavigate();
  const { data: secretsData, isLoading: secretsLoading } = useSecrets();
  const { data: teamsData, isLoading: teamsLoading } = useTeams();
  const currentTeam = useTeamStore((s) => s.currentTeam);
  const { data: auditData, isLoading: auditLoading } = useAuditLogs(
    currentTeam ? { teamId: currentTeam.id, limit: 10 } : undefined
  );

  const secrets = secretsData?.data || [];
  const teams = teamsData?.data || [];
  const recentLogs = (auditData?.data || []).slice(0, 10);

  // Calculate stats from real data
  const totalSecrets = secrets.length;
  const activeSecrets = secrets.length; // All secrets are active by default

  const isLoading = secretsLoading || teamsLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Overview of your secrets and activity</p>
        </div>
        <Button onClick={() => navigate(ROUTES.SECRETS)} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          New Secret
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Secrets</CardTitle>
            <Key className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="mt-1 h-4 w-24" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{totalSecrets}</div>
                <p className="text-muted-foreground text-xs">Across all teams</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Secrets</CardTitle>
            <TrendingUp className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="mt-1 h-4 w-32" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{activeSecrets}</div>
                <p className="text-muted-foreground text-xs">
                  {totalSecrets - activeSecrets} expiring soon
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Teams</CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="mt-1 h-4 w-24" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{teams.length}</div>
                <p className="text-muted-foreground text-xs">Total teams</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Requests</CardTitle>
            <Activity className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
            <p className="text-muted-foreground text-xs">Coming soon</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.AUDIT_LOGS)}>
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoading || auditLoading ? (
              <>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="border-border flex items-start justify-between border-b pb-4"
                  >
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                    <Skeleton className="h-3 w-16" />
                  </div>
                ))}
              </>
            ) : recentLogs.length > 0 ? (
              recentLogs.map(
                (
                  log: {
                    id: number;
                    action: string;
                    resource_type?: string | null;
                    created_at: string;
                  },
                  index: number
                ) => (
                  <div
                    key={log.id}
                    className={`flex items-start justify-between ${index < recentLogs.length - 1 ? "border-border border-b pb-4" : ""}`}
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {log.action
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (c: string) => c.toUpperCase())}
                      </p>
                      {log.resource_type && (
                        <p className="text-muted-foreground text-xs">{log.resource_type}</p>
                      )}
                    </div>
                    <span className="text-muted-foreground shrink-0 text-xs">
                      {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                    </span>
                  </div>
                )
              )
            ) : (
              <div className="py-8 text-center">
                <p className="text-muted-foreground text-sm">
                  No recent activity yet. Start by creating secrets and managing teams.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          className="hover:border-primary cursor-pointer transition-colors"
          onClick={() => navigate(ROUTES.SECRETS)}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              Manage Secrets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              View, create, and manage all your secrets and API keys
            </p>
          </CardContent>
        </Card>

        <Card
          className="hover:border-primary cursor-pointer transition-colors"
          onClick={() => navigate(ROUTES.TEAMS)}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Team Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              Invite members and manage team permissions
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
