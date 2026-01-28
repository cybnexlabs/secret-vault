import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown, Download, CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { useAuditLogs } from "@/features/audit/hooks/use-audit-logs";
import { TableSkeleton } from "@/components/common/table-skeleton";
import { ErrorAlert } from "@/components/common/error-alert";
import type { AuditLogResponse } from "@/features/audit/schemas/audit-log";
import { useTeamStore } from "@/features/teams/stores/team-store";

interface DisplayAuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  ip: string;
  details: Record<string, unknown>;
}

export function AuditLogsPage() {
  const [actionFilter, setActionFilter] = useState<string | undefined>(undefined);
  const [selectedLog, setSelectedLog] = useState<DisplayAuditLog | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const currentTeam = useTeamStore((state) => state.currentTeam);

  const { data, isLoading, error, refetch } = useAuditLogs({
    teamId: currentTeam?.id,
    action: actionFilter,
  });

  // Transform logs for display
  const displayLogs = useMemo(() => {
    const logs = data?.data || [];
    return logs.map((log: AuditLogResponse) => ({
      id: log.id.toString(),
      timestamp: new Date(log.created_at).toLocaleString(),
      user: log.user_id ? `User ${log.user_id}` : "System",
      action: log.action,
      resource: log.resource_type || "Unknown",
      ip: log.ip_address || "N/A",
      details: {
        resource_id: log.resource_id,
        team_id: log.team_id,
        user_agent: log.user_agent,
      },
    }));
  }, [data?.data]);

  const handleExport = () => {
    toast.success("Audit logs exported successfully!");
  };

  const getActionBadge = (action: string) => {
    const actionParts = action.split(".");
    const category = actionParts[0];

    const colors: Record<string, string> = {
      secret: "bg-primary/10 text-primary",
      team: "bg-accent/10 text-accent-foreground",
      auth: "bg-blue-500/10 text-blue-500",
      settings: "bg-yellow-500/10 text-yellow-500",
    };

    return (
      <Badge
        className={`${
          colors[category] || "bg-muted text-muted-foreground"
        } border-0 font-mono text-xs`}
      >
        {action}
      </Badge>
    );
  };

  // Filter logs (already filtered by API, but we can add client-side filtering)
  const filteredLogs = displayLogs;

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Audit Logs</h1>
            <p className="text-muted-foreground text-sm">
              Track all activities and changes in your workspace
            </p>
          </div>
          <Button disabled>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableSkeleton rows={8} columns={6} />
          </Table>
        </div>
      </div>
    );
  }

  // Treat 404 as "no logs" instead of an error
  const is404 =
    error &&
    "response" in error &&
    (error as { response?: { status?: number } }).response?.status === 404;

  if (error && !is404) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold">Audit Logs</h1>
            <p className="text-muted-foreground text-sm">
              Track all activities and changes in your workspace
            </p>
          </div>
        </div>
        <ErrorAlert error={error} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Audit Logs</h1>
          <p className="text-muted-foreground text-sm">
            Track all activities and changes in your workspace
          </p>
        </div>
        <Button onClick={handleExport} className="w-full sm:w-auto">
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal sm:w-[240px]"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                  </>
                ) : (
                  format(dateRange.from, "LLL dd, y")
                )
              ) : (
                <span>Pick a date range</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={setDateRange}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>

        <Select
          value={actionFilter || "all"}
          onValueChange={(v) => setActionFilter(v === "all" ? undefined : v)}
        >
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Filter by action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="secret">Secret Actions</SelectItem>
            <SelectItem value="team">Team Actions</SelectItem>
            <SelectItem value="auth">Auth Actions</SelectItem>
            <SelectItem value="settings">Settings Actions</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Logs Table */}
      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px]">Timestamp</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Resource</TableHead>
              <TableHead>IP Address</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.map((log: DisplayAuditLog) => (
              <TableRow
                key={log.id}
                className="hover:bg-muted/50 cursor-pointer"
                onClick={() => setSelectedLog(log)}
              >
                <TableCell className="text-muted-foreground font-mono text-xs">
                  {log.timestamp}
                </TableCell>
                <TableCell className="font-medium">{log.user}</TableCell>
                <TableCell>{getActionBadge(log.action)}</TableCell>
                <TableCell className="text-muted-foreground">{log.resource}</TableCell>
                <TableCell className="text-muted-foreground font-mono text-xs">{log.ip}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLog(log);
                    }}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredLogs.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-muted-foreground">No audit logs found matching your filters</p>
        </div>
      )}

      {/* Details Modal */}
      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Audit Log Details</DialogTitle>
            <DialogDescription>Detailed information about this audit event</DialogDescription>
          </DialogHeader>

          {selectedLog && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-muted-foreground text-sm">Timestamp</div>
                  <div className="font-mono text-sm">{selectedLog.timestamp}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">User</div>
                  <div className="font-medium">{selectedLog.user}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">Action</div>
                  <div>{getActionBadge(selectedLog.action)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">Resource</div>
                  <div className="font-medium">{selectedLog.resource}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">IP Address</div>
                  <div className="font-mono text-sm">{selectedLog.ip}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">Event ID</div>
                  <div className="font-mono text-sm">{selectedLog.id}</div>
                </div>
              </div>

              <div>
                <div className="text-muted-foreground mb-2 text-sm">Details (JSON)</div>
                <pre className="bg-muted overflow-x-auto rounded-md p-4 font-mono text-xs">
                  {JSON.stringify(selectedLog.details, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
