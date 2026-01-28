import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Download } from "lucide-react";
import { useSecretLogs, useExportSecretLogs } from "../hooks/use-secret-logs";
import { toast } from "sonner";
import { parseApiError } from "@/lib/error-helpers";
import { ErrorAlert } from "@/components/common/error-alert";
import type { SecretLog } from "../schemas/secret";

interface SecretAccessLogProps {
  secretId: number;
}

export function SecretAccessLog({ secretId }: SecretAccessLogProps) {
  const { data: logs, isLoading, error, refetch } = useSecretLogs({ secretId });
  const { exportLogs } = useExportSecretLogs();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async (format: "json" | "csv" | "siem" = "csv") => {
    setIsExporting(true);
    try {
      const response = await exportLogs({ format, secretId });

      // Create download link
      const blob = new Blob([JSON.stringify(response.data)], {
        type: format === "csv" ? "text/csv" : "application/json",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `secret_logs_${secretId}_${new Date().toISOString()}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`Logs exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error(parseApiError(error));
    } finally {
      setIsExporting(false);
    }
  };

  const getActionBadge = (action: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      create: "default",
      read: "secondary",
      update: "outline",
      delete: "destructive",
      rotate: "default",
      rollback: "outline",
    };
    return <Badge variant={variants[action] || "secondary"}>{action}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (error) {
    return <ErrorAlert error={error} onRetry={refetch} />;
  }

  const logsList: SecretLog[] = logs?.data || [];

  if (logsList.length === 0) {
    return (
      <div className="border-border bg-card rounded-lg border p-8 text-center">
        <p className="text-muted-foreground">No access logs available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleExport("csv")}
          disabled={isExporting}
        >
          <Download className="mr-2 h-4 w-4" />
          {isExporting ? "Exporting..." : "Export CSV"}
        </Button>
      </div>

      <div className="border-border bg-card rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>IP Address</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Version Change</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logsList.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString()}
                </TableCell>
                <TableCell>User {log.user_id || "System"}</TableCell>
                <TableCell>{getActionBadge(log.action)}</TableCell>
                <TableCell className="font-mono text-sm">{log.ip_address || "N/A"}</TableCell>
                <TableCell>
                  {log.geo_city && log.geo_country
                    ? `${log.geo_city}, ${log.geo_country}`
                    : log.geo_country || "Unknown"}
                </TableCell>
                <TableCell>
                  {log.version_before && log.version_after ? (
                    <span className="font-mono text-sm">
                      v{log.version_before} → v{log.version_after}
                    </span>
                  ) : (
                    "N/A"
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={log.status === "success" ? "default" : "destructive"}>
                    {log.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
