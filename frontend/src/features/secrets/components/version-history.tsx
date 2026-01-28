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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { RotateCcw } from "lucide-react";
import { useSecretVersions, useRollbackSecret } from "../hooks/use-secret-versions";
import { toast } from "sonner";
import { parseApiError } from "@/lib/error-helpers";
import { ErrorAlert } from "@/components/common/error-alert";
import type { SecretVersion } from "../schemas/secret";

interface VersionHistoryProps {
  secretId: number;
}

export function VersionHistory({ secretId }: VersionHistoryProps) {
  const { data: versions, isLoading, error, refetch } = useSecretVersions(secretId);
  const rollbackMutation = useRollbackSecret(secretId);

  const [rollbackDialog, setRollbackDialog] = useState<{
    open: boolean;
    version: number | null;
  }>({ open: false, version: null });

  const handleRollback = () => {
    if (!rollbackDialog.version) return;

    rollbackMutation.mutate(
      { version: rollbackDialog.version },
      {
        onSuccess: () => {
          toast.success(`Rolled back to version ${rollbackDialog.version}`);
          setRollbackDialog({ open: false, version: null });
        },
        onError: (error) => {
          toast.error(parseApiError(error));
        },
      }
    );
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

  const versionsList: SecretVersion[] = versions?.data || [];

  if (versionsList.length === 0) {
    return (
      <div className="border-border bg-card rounded-lg border p-8 text-center">
        <p className="text-muted-foreground">No version history available</p>
      </div>
    );
  }

  return (
    <>
      <div className="border-border bg-card rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Version</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Created By</TableHead>
              <TableHead>Change Reason</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {versionsList.map((version) => (
              <TableRow key={version.id}>
                <TableCell className="font-mono">
                  v{version.version}
                  {version.version === versionsList[0]?.version && (
                    <Badge className="ml-2" variant="secondary">
                      Current
                    </Badge>
                  )}
                </TableCell>
                <TableCell>{new Date(version.created_at).toLocaleString()}</TableCell>
                <TableCell>User {version.created_by || "System"}</TableCell>
                <TableCell className="max-w-xs truncate">
                  {version.change_reason || "No reason provided"}
                </TableCell>
                <TableCell>
                  {version.rolled_back_at ? (
                    <Badge variant="outline">Rolled Back</Badge>
                  ) : (
                    <Badge variant="default">Active</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {version.version !== versionsList[0]?.version && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRollbackDialog({ open: true, version: version.version })}
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Rollback
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={rollbackDialog.open}
        onOpenChange={(open) => setRollbackDialog({ open, version: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Rollback</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to rollback to version {rollbackDialog.version}? This will
              create a new version with the content from version {rollbackDialog.version}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRollback} disabled={rollbackMutation.isPending}>
              {rollbackMutation.isPending ? "Rolling back..." : "Confirm Rollback"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
