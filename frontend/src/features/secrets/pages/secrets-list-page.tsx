import { ErrorAlert } from "@/components/common/error-alert";
import { TableSkeleton } from "@/components/common/table-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { secretsApi } from "@/features/secrets/api/secrets-api";
import { CreateSecretModal } from "@/features/secrets/components/create-secret-modal";
import { SecretRow } from "@/features/secrets/components/secret-row";
import { useInfiniteSecrets } from "@/features/secrets/hooks/use-infinite-secrets";
import {
  useCreateSecret,
  useDeleteSecret,
  useSecretStats,
} from "@/features/secrets/hooks/use-secrets";
import { useTeamStore } from "@/features/teams/stores/team-store";
import { useCopy } from "@/hooks/use-copy";
import { parseApiError } from "@/lib/error-helpers";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toSecretDetail } from "@/router/routes";
import { ArrowDown, ArrowUp, Copy, Eye, Key, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { ActionItem, DisplaySecret } from "../table/types";

export function SecretsListPage() {
  const navigate = useNavigate();
  const currentTeam = useTeamStore((s) => s.currentTeam);
  const teamId = currentTeam?.id;

  // Filter/sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"created_at" | "last_rotated_at" | "expires_at">(
    "expires_at"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Debounce search
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Data fetching
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteSecrets({
      teamId,
      search: debouncedSearch || undefined,
      keyType: typeFilter !== "all" ? typeFilter : undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
      sortBy,
      sortOrder,
    });

  const { data: stats, isLoading: statsLoading } = useSecretStats(teamId);

  const secrets = data?.secrets || [];
  const total = data?.total || 0;
  // Mutations
  const deleteSecretMutation = useDeleteSecret();
  const createSecretMutation = useCreateSecret();

  // Actions
  const copy = useCopy();

  const handleCopy = useCallback(
    (secretId: number) => {
      copy(
        secretsApi.get(secretId).then((response) => {
          const value = response.data?.value || "";
          if (!value) throw new Error("Unable to decrypt secret value");
          return value;
        })
      );
    },
    [copy]
  );

  const getActions = useCallback(
    (secret: DisplaySecret): ActionItem[] => [
      {
        label: "View/Edit",
        icon: <Eye className="mr-2 h-4 w-4" />,
        onClick: () => navigate(toSecretDetail(secret.id)),
      },
      {
        label: "Copy",
        icon: <Copy className="mr-2 h-4 w-4" />,
        onClick: () => handleCopy(secret.id),
      },
      {
        label: "Delete",
        icon: <Trash2 className="mr-2 h-4 w-4" />,
        onClick: () => {
          deleteSecretMutation.mutate(secret.id, {
            onSuccess: () => toast.success(`${secret.name} has been deleted`),
            onError: (error) => toast.error(parseApiError(error)),
          });
        },
        variant: "destructive" as const,
      },
    ],
    [navigate, deleteSecretMutation, handleCopy]
  );

  const handleCreateSecret = (data: {
    name: string;
    value: string;
    type: string;
    team: string;
    expires_at: string | null;
    permissions: { read: boolean; write: boolean; rotate: boolean };
  }) => {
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
        expires_at: data.expires_at ? new Date(data.expires_at).toISOString() : null,
      },
      {
        onSuccess: () => {
          toast.success("Secret created successfully!");
          setIsCreateModalOpen(false);
        },
        onError: (error) => toast.error(parseApiError(error)),
      }
    );
  };

  const toggleSort = (field: "last_rotated_at" | "expires_at") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // Virtualizer
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: secrets.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => 49,
    overscan: 10,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();

  // No team selected
  if (!teamId) {
    return (
      <div className="space-y-6">
        <div className="border-border bg-card/50 rounded-lg border-b px-6 py-4">
          <h2 className="text-xl font-semibold">Secrets</h2>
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

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="border-border bg-card/50 rounded-lg border-b px-6 py-4">
          <h2 className="text-xl font-semibold">Secrets</h2>
        </div>
        <ErrorAlert error={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Filters */}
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
          <Button onClick={() => setIsCreateModalOpen(true)} className="w-full sm:w-auto">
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
              <SelectItem value="all" className="cursor-pointer">
                All Types
              </SelectItem>
              <SelectItem value="API Key" className="cursor-pointer">
                API Key
              </SelectItem>
              <SelectItem value="Password" className="cursor-pointer">
                Password
              </SelectItem>
              <SelectItem value="Token" className="cursor-pointer">
                Token
              </SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="cursor-pointer">
                All Status
              </SelectItem>
              <SelectItem value="active" className="cursor-pointer">
                Active
              </SelectItem>
              <SelectItem value="expiring-soon" className="cursor-pointer">
                Expiring Soon
              </SelectItem>
              <SelectItem value="expired" className="cursor-pointer">
                Expired
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-border bg-card rounded-lg border p-4">
          <div className="text-muted-foreground mb-1 text-sm">Total Secrets</div>
          <div className="text-2xl font-semibold">
            {statsLoading ? "..." : (stats?.total_count ?? 0)}
          </div>
        </div>
        <div className="border-border bg-card rounded-lg border p-4">
          <div className="text-muted-foreground mb-1 text-sm">Active</div>
          <div className="text-2xl font-semibold text-green-600">
            {statsLoading ? "..." : (stats?.active_count ?? 0)}
          </div>
        </div>
        <div className="border-border bg-card rounded-lg border p-4">
          <div className="text-muted-foreground mb-1 text-sm">Expiring Soon</div>
          <div className="text-2xl font-semibold text-yellow-600">
            {statsLoading ? "..." : (stats?.expiring_soon_count ?? 0)}
          </div>
        </div>
        <div className="border-border bg-card rounded-lg border p-4">
          <div className="text-muted-foreground mb-1 text-sm">Total Results</div>
          <div className="text-2xl font-semibold">{total}</div>
        </div>
      </div>

      {/* Table */}
      <div className="border-border bg-card overflow-hidden rounded-lg border">
        {isLoading ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Last Rotated</TableHead>
                  <TableHead>Expires In</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="bg-card sticky right-0 w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableSkeleton rows={5} columns={6} />
            </Table>
          </div>
        ) : secrets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="bg-primary/10 mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <Key className="text-primary h-8 w-8" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">No secrets found</h3>
            <p className="text-muted-foreground mb-4 max-w-md">
              {searchQuery || typeFilter !== "all" || statusFilter !== "all"
                ? "Try adjusting your filters or search query"
                : "Get started by creating a new secret"}
            </p>
          </div>
        ) : (
          <>
            <div
              ref={scrollContainerRef}
              className="overflow-auto"
              style={{ maxHeight: "calc(100vh - 400px)" }}
            >
              <table className="w-full caption-bottom text-sm">
                <TableHeader className="bg-card sticky top-0 z-10">
                  <TableRow>
                    <TableHead className="min-w-[150px]">Name</TableHead>
                    <TableHead className="min-w-[100px]">Type</TableHead>
                    <TableHead className="min-w-[150px]">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleSort("last_rotated_at")}
                        className="hover:bg-accent"
                      >
                        Last Rotated
                        {sortBy === "last_rotated_at" &&
                          (sortOrder === "asc" ? (
                            <ArrowUp className="ml-2 h-4 w-4" />
                          ) : (
                            <ArrowDown className="ml-2 h-4 w-4" />
                          ))}
                      </Button>
                    </TableHead>
                    <TableHead className="min-w-[130px]">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleSort("expires_at")}
                        className="hover:bg-accent"
                      >
                        Expires In
                        {sortBy === "expires_at" &&
                          (sortOrder === "asc" ? (
                            <ArrowUp className="ml-2 h-4 w-4" />
                          ) : (
                            <ArrowDown className="ml-2 h-4 w-4" />
                          ))}
                      </Button>
                    </TableHead>
                    <TableHead className="min-w-[120px]">Status</TableHead>
                    <TableHead className="bg-card sticky right-0 w-[50px] shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.1)]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {virtualRows.length > 0 && <tr style={{ height: `${virtualRows[0].start}px` }} />}
                  {virtualRows.map((virtualRow) => {
                    const secret = secrets[virtualRow.index];
                    return (
                      <SecretRow
                        key={secret.id}
                        secret={secret}
                        actions={getActions(secret)}
                        onNavigate={() => navigate(toSecretDetail(secret.id))}
                      />
                    );
                  })}
                  {virtualRows.length > 0 && (
                    <tr
                      style={{
                        height: `${rowVirtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end}px`,
                      }}
                    />
                  )}
                </TableBody>
              </table>
            </div>

            {/* Load More */}
            {hasNextPage && (
              <div className="flex justify-center border-t p-4">
                <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                  {isFetchingNextPage ? "Loading..." : "Load More"}
                </Button>
              </div>
            )}
          </>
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
