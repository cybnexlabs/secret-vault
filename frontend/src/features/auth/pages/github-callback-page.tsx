import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useGitHubOAuth, useMe } from "@/features/auth/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { ROUTES } from "@/router/routes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { parseApiError } from "@/lib/error-helpers";

export function GitHubCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const githubOAuthMutation = useGitHubOAuth();
  const { refetch: fetchUser } = useMe();
  const hasAttemptedAuth = useRef(false);

  useEffect(() => {
    if (hasAttemptedAuth.current) {
      return;
    }
    hasAttemptedAuth.current = true;

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    if (error) {
      navigate(`${ROUTES.LOGIN}?error=github_auth_denied`);
      return;
    }

    if (!code) {
      navigate(`${ROUTES.LOGIN}?error=missing_code`);
      return;
    }

    if (!state) {
      navigate(`${ROUTES.LOGIN}?error=github_auth_failed`);
      return;
    }

    githubOAuthMutation.mutate(
      { code, state },
      {
        onSuccess: async () => {
          await fetchUser();
          navigate(ROUTES.DASHBOARD);
        },
        onError: () => {
          navigate(`${ROUTES.LOGIN}?error=github_auth_failed`);
        },
      }
    );
  }, [searchParams, navigate]);

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <div className="bg-primary flex h-10 w-10 items-center justify-center rounded-lg">
              <Lock className="text-primary-foreground h-6 w-6" />
            </div>
            <h1 className="text-foreground text-2xl font-semibold">SecretVault</h1>
          </div>
          <CardTitle>Authenticating with GitHub</CardTitle>
          <CardDescription>Please wait while we complete your sign in...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {githubOAuthMutation.isError ? (
            <Alert variant="destructive">
              <AlertDescription>{parseApiError(githubOAuthMutation.error)}</AlertDescription>
            </Alert>
          ) : (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="text-primary h-8 w-8 animate-spin" />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
