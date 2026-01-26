import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Key, Users, Activity, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { ROUTES } from "@/router/routes";

const mockStats = {
  totalSecrets: 127,
  activeSecrets: 122,
  teamMembers: 4,
  apiRequests: "2.4k",
};

const mockRecentActivity = [
  {
    id: "1",
    action: "Secret rotated",
    resource: "GitHub API Key",
    user: "john@acme.com",
    time: "2 minutes ago",
    type: "secret",
  },
  {
    id: "2",
    action: "Member added",
    resource: "Sarah Johnson",
    user: "admin@acme.com",
    time: "1 hour ago",
    type: "team",
  },
  {
    id: "3",
    action: "Secret created",
    resource: "Stripe Secret Key",
    user: "john@acme.com",
    time: "3 hours ago",
    type: "secret",
  },
  {
    id: "4",
    action: "Secret accessed",
    resource: "Database Password",
    user: "sarah@acme.com",
    time: "5 hours ago",
    type: "secret",
  },
  {
    id: "5",
    action: "Role changed",
    resource: "Mike Wilson",
    user: "admin@acme.com",
    time: "1 day ago",
    type: "team",
  },
];

export function DashboardPage() {
  const navigate = useNavigate();

  const getActivityBadge = (type: string) => {
    switch (type) {
      case "secret":
        return <Badge variant="default">Secret</Badge>;
      case "team":
        return <Badge variant="secondary">Team</Badge>;
      case "auth":
        return <Badge className="bg-blue-500">Auth</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Overview of your secrets and activity</p>
        </div>
        <Button onClick={() => navigate(ROUTES.SECRETS)}>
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
            <div className="text-2xl font-bold">{mockStats.totalSecrets}</div>
            <p className="text-muted-foreground text-xs">Across all teams</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Secrets</CardTitle>
            <TrendingUp className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.activeSecrets}</div>
            <p className="text-muted-foreground text-xs">
              {mockStats.totalSecrets - mockStats.activeSecrets} expiring soon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.teamMembers}</div>
            <p className="text-muted-foreground text-xs">4/10 seats used</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Requests</CardTitle>
            <Activity className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.apiRequests}</div>
            <p className="text-muted-foreground text-xs">This month</p>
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
            {mockRecentActivity.map((activity) => (
              <div
                key={activity.id}
                className="border-border flex items-start justify-between border-b pb-4 last:border-0 last:pb-0"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{activity.action}</p>
                    {getActivityBadge(activity.type)}
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {activity.resource} • by {activity.user}
                  </p>
                </div>
                <p className="text-muted-foreground text-xs whitespace-nowrap">{activity.time}</p>
              </div>
            ))}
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
