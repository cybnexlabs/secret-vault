import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit, Copy, RotateCw, Trash2, Eye, EyeOff, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/router/routes";
import { useSecret, useDecryptSecret, useDeleteSecret } from "@/features/secrets/hooks/use-secrets";
import { ErrorAlert } from "@/components/common/error-alert";
import { parseApiError } from "@/lib/error-helpers";
import { formatRelativeTime } from "@/lib/format-helpers";
import { EditSecretModal } from "@/features/secrets/components/edit-secret-modal";
import { RotateSecretModal } from "@/features/secrets/components/rotate-secret-modal";
import { VersionHistory } from "@/features/secrets/components/version-history";
import { SecretAccessLog } from "@/features/secrets/components/secret-access-log";

export function SecretDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const secretId = Number(id);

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
        toast.info("Secret value hidden automatically");
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [isRevealed]);

  const handleReveal = async () => {
    if (!isRevealed) {
      await refetchDecrypted();
      setIsRevealed(true);
      toast.success("Secret revealed - will auto-hide in 10 seconds");
    } else {
      setIsRevealed(false);
    }
  };

  const handleCopy = async () => {
    if (!decryptedSecret?.data) {
      await refetchDecrypted();
    }
    const value = decryptedSecret?.data?.value || "***";
    navigator.clipboard.writeText(value);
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

    if (confirm(`Are you sure you want to delete "${secret.data.key}"?`)) {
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
              <h2 className="text-2xl font-semibold">{secretData.key}</h2>
              <Badge variant="secondary">Secret</Badge>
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
                  <dt className="text-muted-foreground text-sm">Description</dt>
                  <dd className="text-sm font-medium">
                    {secretData.description || "No description"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border-border bg-card rounded-lg border p-6">
              <h3 className="mb-4 font-semibold">Rotation Status</h3>
              <div className="space-y-3">
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-muted-foreground">Rotation recommended</span>
                    <span className="font-medium">Every 90 days</span>
                  </div>
                  <Progress value={30} className="h-2" />
                </div>
                <div className="border-border border-t pt-3">
                  <dt className="text-muted-foreground text-sm">Auto-rotate</dt>
                  <dd className="text-sm font-medium">Not configured</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Created by</dt>
                  <dd className="text-sm font-medium">User {secretData.created_by}</dd>
                </div>
              </div>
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
            secret={secret.data}
            open={editModalOpen}
            onOpenChange={setEditModalOpen}
          />
          <RotateSecretModal
            secretId={secretId}
            secretName={secret.data.key}
            open={rotateModalOpen}
            onOpenChange={setRotateModalOpen}
          />
        </>
      )}
    </div>
  );
}
