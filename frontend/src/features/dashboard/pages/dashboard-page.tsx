import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuditLogs } from "@/features/audit/hooks/use-audit-logs";
import { useSecretStats } from "@/features/secrets/hooks/use-secrets";
import { useTeamStats } from "@/features/teams/hooks/use-teams";
import { useTeamStore } from "@/features/teams/stores/team-store";
import { ROUTES } from "@/router/routes";
import { formatDistanceToNow } from "date-fns";
import { Activity, ArrowRight, Key, Plus, TrendingUp, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function DashboardPage() {
  const navigate = useNavigate();
  const currentTeam = useTeamStore((s) => s.currentTeam);
  const { data: secretStats, isLoading: secretStatsLoading } = useSecretStats(currentTeam?.id);
  const { data: teamStats, isLoading: teamStatsLoading } = useTeamStats(currentTeam?.id ?? 0);
  const { data: auditData, isLoading: auditLoading } = useAuditLogs(
    currentTeam ? { teamId: currentTeam.id, limit: 6 } : undefined
  );

  const recentLogs = auditData?.data || [];

  const isLoading = secretStatsLoading || teamStatsLoading;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex shrink-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
      <div className="grid shrink-0 gap-4 md:grid-cols-2 lg:grid-cols-4">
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
                <div className="text-2xl font-bold">{secretStats?.total_count ?? 0}</div>
                <p className="text-muted-foreground text-xs">In current team</p>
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
                <div className="text-2xl font-bold">{secretStats?.active_count ?? 0}</div>
                <p className="text-muted-foreground text-xs">
                  {secretStats?.expiring_soon_count ?? 0} expiring within 7 days
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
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
                <div className="text-2xl font-bold">{teamStats?.members_count ?? 0}</div>
                <p className="text-muted-foreground text-xs">In current team</p>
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
      <Card className="flex min-h-[300px] flex-col gap-2">
        <CardHeader className="shrink-0">
          <div className="flex items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.AUDIT_LOGS)}>
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="min-h-0 flex-1 overflow-y-auto">
          {/* Column headers */}
          <div className="mb-4 grid grid-cols-4 gap-4 pb-2">
            <span className="text-muted-foreground text-xs font-medium">Resource Type</span>
            <span className="text-muted-foreground text-xs font-medium">Action</span>
            <span className="text-muted-foreground text-xs font-medium">User</span>
            <span className="text-muted-foreground text-right text-xs font-medium">When</span>
          </div>
          <div className="space-y-3">
            {isLoading || auditLoading ? (
              <>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="grid grid-cols-4 gap-4">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="ml-auto h-4 w-16" />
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
                    user_id?: number | null;
                    created_at: string;
                  },
                  index: number
                ) => (
                  <div
                    key={log.id}
                    className={`grid grid-cols-4 gap-4 ${index < recentLogs.length - 1 ? "border-border/20 border-b pb-3" : ""}`}
                  >
                    <span className="text-muted-foreground truncate text-sm">
                      {log.resource_type ?? "-"}
                    </span>
                    <span className="truncate text-sm font-medium">
                      {log.action
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (c: string) => c.toUpperCase())}
                    </span>
                    <span className="text-muted-foreground truncate text-sm">
                      {log.user_id ? `User ${log.user_id}` : "System"}
                    </span>
                    <span className="text-muted-foreground text-right text-xs">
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
            {recentLogs.length > 0 && (
              <p className="text-muted-foreground mt-4 text-center text-xs">
                Showing last {recentLogs.length} events.{" "}
                <button
                  onClick={() => navigate(ROUTES.AUDIT_LOGS)}
                  className="text-primary hover:underline"
                >
                  View full activity log
                </button>
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid shrink-0 gap-4 md:grid-cols-2">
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
