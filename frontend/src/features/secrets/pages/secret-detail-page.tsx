import { ErrorAlert } from "@/components/common/error-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EditSecretModal } from "@/features/secrets/components/edit-secret-modal";
import { RotateSecretModal } from "@/features/secrets/components/rotate-secret-modal";
import { SecretAccessLog } from "@/features/secrets/components/secret-access-log";
import { VersionHistory } from "@/features/secrets/components/version-history";
import { useDecryptSecret, useDeleteSecret, useSecret } from "@/features/secrets/hooks/use-secrets";
import { parseApiError } from "@/lib/error-helpers";
import { formatRelativeTime } from "@/lib/format-helpers";
import { ROUTES } from "@/router/routes";
import { ChevronLeft, Copy, Edit, Eye, EyeOff, RotateCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export function SecretDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const secretId = Number(id);
  const queryClient = useQueryClient();

  const { data: secret, isLoading, error, refetch } = useSecret(secretId);
  const { data: decryptedSecret, refetch: refetchDecrypted } = useDecryptSecret(secretId);
  const deleteSecretMutation = useDeleteSecret();

  const [isRevealed, setIsRevealed] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [rotateModalOpen, setRotateModalOpen] = useState(false);

  useEffect(() => {
    if (isRevealed) {
      const timer = setTimeout(() => {
        setIsRevealed(false);
        // Clear decrypted secret from cache
        queryClient.removeQueries({ queryKey: ["secret", secretId, "decrypted"] });
        toast.info("Secret value hidden automatically");
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [isRevealed, queryClient, secretId]);

  const handleReveal = async () => {
    if (!isRevealed) {
      await refetchDecrypted();
      setIsRevealed(true);
      toast.success("Secret revealed - will auto-hide in 10 seconds");
    } else {
      setIsRevealed(false);
      // Clear decrypted secret from cache immediately
      queryClient.removeQueries({ queryKey: ["secret", secretId, "decrypted"] });
    }
  };

  const handleCopy = async () => {
    // Fetch decrypted value if not already in cache
    const result = await refetchDecrypted();
    const value = result.data?.data?.value || "***";

    // Copy to clipboard
    navigator.clipboard.writeText(value);

    // Immediately clear decrypted secret from cache
    queryClient.removeQueries({ queryKey: ["secret", secretId, "decrypted"] });

    toast.success("Secret copied to clipboard!", {
      duration: 2000,
    });
  };

  const handleRotate = () => {
    setRotateModalOpen(true);
  };

  const handleEdit = () => {
    setEditModalOpen(true);
  };

  const handleDelete = () => {
    if (!secret?.data) return;

    if (confirm(`Are you sure you want to delete "${secret.data.name}"?`)) {
      deleteSecretMutation.mutate(secretId, {
        onSuccess: () => {
          toast.success("Secret deleted successfully");
          navigate(ROUTES.SECRETS);
        },
        onError: (error) => {
          toast.error(parseApiError(error));
        },
      });
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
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
            <Skeleton className="h-10 w-64" />
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  // Error state
  if (error || !secret?.data) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.SECRETS)} className="mb-4">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Secrets
        </Button>
        <ErrorAlert error={error} onRetry={refetch} />
      </div>
    );
  }

  const secretData = secret.data;
  const secretValue =
    isRevealed && decryptedSecret?.data?.value ? decryptedSecret.data.value : "***";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-border bg-card/50 rounded-lg border-b pb-4">
        <div className="px-4 py-4 sm:px-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(ROUTES.SECRETS)}
            className="mb-4"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Secrets
          </Button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold">{secretData.name}</h2>
              <Badge variant="secondary">{secretData.key_type || "Secret"}</Badge>
              <Badge className="bg-accent text-accent-foreground">Active</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleEdit}>
                <Edit className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRotate}>
                <RotateCw className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Rotate</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={handleDelete}
                disabled={deleteSecretMutation.isPending}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">
                  {deleteSecretMutation.isPending ? "Deleting..." : "Delete"}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="version-history">Version History</TabsTrigger>
          <TabsTrigger value="access-log">Access Log</TabsTrigger>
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border-border bg-card rounded-lg border p-6">
              <h3 className="mb-4 font-semibold">Metadata</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-muted-foreground text-sm">Created</dt>
                  <dd className="text-sm font-medium">
                    {new Date(secretData.created_at).toLocaleDateString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Last Modified</dt>
                  <dd className="text-sm font-medium">
                    {formatRelativeTime(secretData.updated_at)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Last Rotated</dt>
                  <dd className="text-sm font-medium">
                    {secretData.last_rotated_at
                      ? formatRelativeTime(secretData.last_rotated_at)
                      : "Never"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Type</dt>
                  <dd className="text-sm font-medium">{secretData.key_type || "Not specified"}</dd>
                </div>
              </dl>
            </div>

            <div className="border-border bg-card rounded-lg border p-6">
              <h3 className="mb-4 font-semibold">Additional Info</h3>
              <dl className="space-y-3">
                {secretData.expires_at &&
                  (() => {
                    const now = new Date();
                    const expiresAt = new Date(secretData.expires_at);
                    const totalDays = Math.ceil(
                      (expiresAt.getTime() - new Date(secretData.created_at).getTime()) /
                        (1000 * 60 * 60 * 24)
                    );
                    const daysRemaining = Math.ceil(
                      (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
                    );
                    const progressValue = Math.max(
                      0,
                      Math.min(100, ((totalDays - daysRemaining) / totalDays) * 100)
                    );

                    return (
                      <div>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="text-muted-foreground">Expires in</span>
                          <span className="font-medium">
                            {daysRemaining > 0 ? `${daysRemaining} days` : "Expired"}
                          </span>
                        </div>
                        <Progress value={progressValue} className="h-2" />
                      </div>
                    );
                  })()}
                {secretData.rotation_schedule &&
                  (() => {
                    const now = new Date();
                    const lastRotated = secretData.last_rotated_at
                      ? new Date(secretData.last_rotated_at)
                      : new Date(secretData.created_at);
                    const rotationPeriod = parseInt(secretData.rotation_schedule);
                    const daysSinceRotation = Math.floor(
                      (now.getTime() - lastRotated.getTime()) / (1000 * 60 * 60 * 24)
                    );
                    const daysUntilRotation = Math.max(0, rotationPeriod - daysSinceRotation);
                    const rotationProgress = Math.min(
                      100,
                      (daysSinceRotation / rotationPeriod) * 100
                    );

                    return (
                      <div>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="text-muted-foreground">Rotation due in</span>
                          <span className="font-medium">
                            {daysUntilRotation > 0
                              ? `${daysUntilRotation} days`
                              : "Rotation recommended"}
                          </span>
                        </div>
                        <Progress value={rotationProgress} className="h-2" />
                      </div>
                    );
                  })()}
                <div>
                  <dt className="text-muted-foreground text-sm">Auto-rotate</dt>
                  <dd className="text-sm font-medium">
                    {secretData.rotation_schedule
                      ? `Every ${secretData.rotation_schedule} days`
                      : "Not configured"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Encryption Version</dt>
                  <dd className="text-sm font-medium">v{secretData.encryption_version}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Created by</dt>
                  <dd className="text-sm font-medium">
                    {secretData.created_by ? `User #${secretData.created_by}` : "System"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </TabsContent>

        {/* Version History Tab */}
        <TabsContent value="version-history" className="mt-6">
          <VersionHistory secretId={secretId} />
        </TabsContent>

        {/* Access Log Tab */}
        <TabsContent value="access-log" className="mt-6">
          <SecretAccessLog secretId={secretId} />
        </TabsContent>
      </Tabs>

      {/* Modals */}
      {secret?.data && (
        <>
          <EditSecretModal
            secret={{
              id: secret.data.id,
              name: secret.data.name,
              key_type: secret.data.key_type,
              rotation_schedule: secret.data.rotation_schedule,
            }}
            open={editModalOpen}
            onOpenChange={setEditModalOpen}
          />
          <RotateSecretModal
            secretId={secretId}
            secretName={secret.data.name}
            open={rotateModalOpen}
            onOpenChange={setRotateModalOpen}
          />
        </>
      )}
    </div>
  );
}
