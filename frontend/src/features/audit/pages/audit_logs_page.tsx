import { useState } from "react";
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

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  ip: string;
  details: Record<string, unknown>;
}

const mockLogs: AuditLog[] = [
  {
    id: "1",
    timestamp: "2026-01-25 14:32:15",
    user: "john@acme.com",
    action: "secret.view",
    resource: "GitHub API Key",
    ip: "192.168.1.1",
    details: { secretId: "sec_abc123", success: true },
  },
  {
    id: "2",
    timestamp: "2026-01-25 13:15:42",
    user: "jane@acme.com",
    action: "secret.rotate",
    resource: "Stripe Secret Key",
    ip: "192.168.1.2",
    details: { secretId: "sec_def456", previousValue: "***", newValue: "***" },
  },
  {
    id: "3",
    timestamp: "2026-01-25 12:08:33",
    user: "mike@acme.com",
    action: "secret.create",
    resource: "AWS Access Token",
    ip: "192.168.1.3",
    details: { secretId: "sec_ghi789", type: "Token" },
  },
  {
    id: "4",
    timestamp: "2026-01-25 11:45:21",
    user: "john@acme.com",
    action: "team.member_added",
    resource: "sarah@acme.com",
    ip: "192.168.1.1",
    details: { role: "Viewer", invitedBy: "john@acme.com" },
  },
  {
    id: "5",
    timestamp: "2026-01-25 10:22:14",
    user: "jane@acme.com",
    action: "secret.update",
    resource: "Database Password",
    ip: "192.168.1.2",
    details: { secretId: "sec_jkl012", fields: ["name", "rotation_period"] },
  },
  {
    id: "6",
    timestamp: "2026-01-25 09:18:05",
    user: "mike@acme.com",
    action: "secret.delete",
    resource: "Old API Key",
    ip: "192.168.1.3",
    details: { secretId: "sec_mno345", deletedBy: "mike@acme.com" },
  },
  {
    id: "7",
    timestamp: "2026-01-24 18:42:11",
    user: "john@acme.com",
    action: "auth.login",
    resource: "GitHub OAuth",
    ip: "192.168.1.1",
    details: { provider: "github", success: true },
  },
  {
    id: "8",
    timestamp: "2026-01-24 16:33:29",
    user: "sarah@acme.com",
    action: "secret.view",
    resource: "SendGrid API Key",
    ip: "192.168.1.4",
    details: { secretId: "sec_pqr678", success: true },
  },
];

export function AuditLogsPage() {
  const [logs] = useState<AuditLog[]>(mockLogs);
  const [userFilter, setUserFilter] = useState<string>("all");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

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

  const filteredLogs = logs.filter((log) => {
    const matchesUser = userFilter === "all" || log.user === userFilter;
    const matchesAction = actionFilter === "all" || log.action.startsWith(actionFilter);
    return matchesUser && matchesAction;
  });

  const uniqueUsers = Array.from(new Set(logs.map((log) => log.user)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Audit Logs</h1>
          <p className="text-muted-foreground text-sm">
            Track all activities and changes in your workspace
          </p>
        </div>
        <Button onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-[240px] justify-start text-left font-normal">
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

        <Select value={userFilter} onValueChange={setUserFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by user" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Users</SelectItem>
            {uniqueUsers.map((user) => (
              <SelectItem key={user} value={user}>
                {user}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-[200px]">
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
            {filteredLogs.map((log) => (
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
