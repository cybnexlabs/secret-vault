import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, MoreVertical, Eye, Edit, Copy, RotateCw, Trash2, Key } from "lucide-react";
import { toast } from "sonner";
import { CreateSecretModal } from "@/features/secrets/components/create-secret-modal";
import { useSecrets, useDeleteSecret, useCreateSecret } from "@/features/secrets/hooks/use-secrets";
import type { SecretResponse } from "@/features/secrets/schemas/secret";
import { useTeamStore } from "@/features/teams/stores/team-store";
import { TableSkeleton } from "@/components/common/table-skeleton";
import { ErrorAlert } from "@/components/common/error-alert";
import { parseApiError } from "@/lib/error-helpers";
import {
  formatRelativeTime,
  formatExpiresIn,
  calculateSecretStatus,
  inferSecretType,
} from "@/lib/format-helpers";

export function SecretsListPage() {
  const navigate = useNavigate();
  const teamId = useTeamStore((s) => s.currentTeam?.id);
  const { data, isLoading, error, refetch } = useSecrets();
  const deleteSecretMutation = useDeleteSecret();
  const createSecretMutation = useCreateSecret();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Transform backend data to display format
  const displaySecrets = useMemo(() => {
    const secrets = data?.data || [];
    return secrets.map((secret: SecretResponse) => ({
      id: secret.id.toString(),
      name: secret.name,
      type: secret.key_type || inferSecretType(secret.name),
      lastRotated: formatRelativeTime(secret.last_rotated_at || secret.created_at),
      expiresIn: formatExpiresIn(secret.last_rotated_at || secret.created_at),
      status: calculateSecretStatus(secret.last_rotated_at || secret.created_at),
    }));
  }, [data?.data]);

  const handleCopy = (secretName: string) => {
    toast.info(`${secretName} requires decryption. View the secret detail page to copy the value.`);
  };

  const handleDelete = (secretId: string, secretName: string) => {
    deleteSecretMutation.mutate(Number(secretId), {
      onSuccess: () => {
        toast.success(`${secretName} has been deleted`);
      },
      onError: (error) => {
        toast.error(parseApiError(error));
      },
    });
  };

  const handleRotate = (secretName: string) => {
    toast.info(`Navigate to ${secretName} detail page to rotate the secret`);
  };

  const handleCreateSecret = (data: {
    name: string;
    value: string;
    type: string;
    team: string;
    autoRotate: string | null;
    permissions: { read: boolean; write: boolean; rotate: boolean };
  }) => {
    // Use team from modal data, fallback to current team from store
    const selectedTeamId = data.team ? Number(data.team) : teamId;

    if (!selectedTeamId) {
      toast.error("Please select a team first");
      return;
    }

    createSecretMutation.mutate(
      {
        name: data.name,
        value: data.value,
        team_id: selectedTeamId,
        key_type: data.type,
        rotation_schedule: data.autoRotate || null,
      },
      {
        onSuccess: () => {
          toast.success("Secret created successfully!");
          setIsCreateModalOpen(false);
        },
        onError: (error) => {
          toast.error(parseApiError(error));
        },
      }
    );
  };

  const filteredSecrets = displaySecrets.filter(
    (secret: {
      id: string;
      name: string;
      type: "API Key" | "Password" | "Token";
      lastRotated: string;
      expiresIn: string;
      status: "active" | "expiring-soon" | "expired";
    }) => {
      const matchesSearch = secret.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === "all" || secret.type === typeFilter;
      const matchesStatus = statusFilter === "all" || secret.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    }
  );

  const getStatusBadge = (status: "active" | "expiring-soon" | "expired") => {
    switch (status) {
      case "active":
        return <Badge className="bg-accent text-accent-foreground">Active</Badge>;
      case "expiring-soon":
        return <Badge className="bg-yellow-500 text-white">Expiring Soon</Badge>;
      case "expired":
        return <Badge className="bg-destructive text-destructive-foreground">Expired</Badge>;
    }
  };

  const getTypeBadge = (type: "API Key" | "Password" | "Token") => {
    return <Badge variant="secondary">{type}</Badge>;
  };

  // Show message if no team selected
  if (!teamId) {
    return (
      <div className="space-y-6">
        <div className="border-border bg-card/50 rounded-lg border-b">
          <div className="flex items-center justify-between px-6 py-4">
            <h2 className="text-xl font-semibold">Secrets</h2>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="bg-primary/10 mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <Key className="text-primary h-8 w-8" />
          </div>
          <h3 className="mb-2 text-lg font-semibold">Select a team</h3>
          <p className="text-muted-foreground mb-4 max-w-md">
            Please select a team from the sidebar to view and manage secrets.
          </p>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="border-border bg-card/50 rounded-lg border-b">
          <div className="flex items-center justify-between px-6 py-4">
            <h2 className="text-xl font-semibold">Secrets</h2>
            <Button disabled>
              <Plus className="mr-2 h-4 w-4" />
              New Secret
            </Button>
          </div>
        </div>
        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Last Rotated</TableHead>
                <TableHead>Expires In</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableSkeleton rows={5} columns={6} />
          </Table>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="border-border bg-card/50 rounded-lg border-b">
          <div className="flex items-center justify-between px-6 py-4">
            <h2 className="text-xl font-semibold">Secrets</h2>
          </div>
        </div>
        <ErrorAlert error={error} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* No Team Selected Warning */}
      {!teamId && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-900/20">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>No team selected.</strong> Please select a team from the dropdown in the top bar
            to view and manage secrets.
          </p>
        </div>
      )}

      {/* Top Bar */}
      <div className="border-border bg-card/50 rounded-lg border-b">
        <div className="flex flex-col justify-between gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-1 items-center gap-4">
            <h2 className="text-xl font-semibold">Secrets</h2>
            <div className="relative max-w-md flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
              <Input
                placeholder="Search secrets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full sm:w-auto"
            disabled={!teamId}
            title={!teamId ? "Please select a team first" : "Create a new secret"}
          >
            <Plus className="mr-2 h-4 w-4" />
            New Secret
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col items-stretch gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-6">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="API Key">API Key</SelectItem>
              <SelectItem value="Password">Password</SelectItem>
              <SelectItem value="Token">Token</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="expiring-soon">Expiring Soon</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-border bg-card rounded-lg border p-4">
          <div className="text-muted-foreground mb-1 text-sm">Total Secrets</div>
          <div className="text-2xl font-semibold">{displaySecrets.length}</div>
        </div>
        <div className="border-border bg-card rounded-lg border p-4">
          <div className="text-muted-foreground mb-1 text-sm">Active</div>
          <div className="text-2xl font-semibold text-green-600">
            {
              displaySecrets.filter(
                (s: { status: "active" | "expiring-soon" | "expired" }) => s.status === "active"
              ).length
            }
          </div>
        </div>
        <div className="border-border bg-card rounded-lg border p-4">
          <div className="text-muted-foreground mb-1 text-sm">Expiring Soon</div>
          <div className="text-2xl font-semibold text-yellow-600">
            {
              displaySecrets.filter(
                (s: { status: "active" | "expiring-soon" | "expired" }) =>
                  s.status === "expiring-soon"
              ).length
            }
          </div>
        </div>
        <div className="border-border bg-card rounded-lg border p-4">
          <div className="text-muted-foreground mb-1 text-sm">Expired</div>
          <div className="text-2xl font-semibold text-red-600">
            {
              displaySecrets.filter(
                (s: { status: "active" | "expiring-soon" | "expired" }) => s.status === "expired"
              ).length
            }
          </div>
        </div>
      </div>

      {/* Secrets Table */}
      <div>
        {filteredSecrets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="bg-primary/10 mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <Key className="text-primary h-8 w-8" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">
              {searchQuery || typeFilter !== "all" || statusFilter !== "all"
                ? "No secrets found"
                : "Create your first secret"}
            </h3>
            <p className="text-muted-foreground mb-4 max-w-md">
              {searchQuery || typeFilter !== "all" || statusFilter !== "all"
                ? "Try adjusting your filters or search query"
                : "Get started by creating a new secret to securely store your API keys, passwords, and tokens."}
            </p>
            {!searchQuery && typeFilter === "all" && statusFilter === "all" && (
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Secret
              </Button>
            )}
          </div>
        ) : (
          <div className="border-border bg-card overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Last Rotated</TableHead>
                  <TableHead>Expires In</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSecrets.map(
                  (secret: {
                    id: string;
                    name: string;
                    type: "API Key" | "Password" | "Token";
                    lastRotated: string;
                    expiresIn: string;
                    status: "active" | "expiring-soon" | "expired";
                  }) => (
                    <TableRow
                      key={secret.id}
                      className="group hover:bg-muted/50 cursor-pointer"
                      onClick={() => navigate(`/secrets/${secret.id}`)}
                    >
                      <TableCell className="font-medium">{secret.name}</TableCell>
                      <TableCell>{getTypeBadge(secret.type)}</TableCell>
                      <TableCell className="text-muted-foreground">{secret.lastRotated}</TableCell>
                      <TableCell className="text-muted-foreground">{secret.expiresIn}</TableCell>
                      <TableCell>{getStatusBadge(secret.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="opacity-0 group-hover:opacity-100"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/secrets/${secret.id}`);
                              }}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopy(secret.name);
                              }}
                            >
                              <Copy className="mr-2 h-4 w-4" />
                              Copy
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRotate(secret.name);
                              }}
                            >
                              <RotateCw className="mr-2 h-4 w-4" />
                              Rotate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(secret.id, secret.name);
                              }}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <CreateSecretModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onCreateSecret={handleCreateSecret}
      />
    </div>
  );
}
