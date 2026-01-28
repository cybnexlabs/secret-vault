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
    // Prevent multiple authentication attempts
    if (hasAttemptedAuth.current) {
      return;
    }
    hasAttemptedAuth.current = true;

    // Extract query parameters
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    // Handle error cases
    if (error) {
      // User denied access or GitHub error
      navigate(`${ROUTES.LOGIN}?error=github_auth_denied`);
      return;
    }

    if (!code) {
      // Missing authorization code
      navigate(`${ROUTES.LOGIN}?error=missing_code`);
      return;
    }

    if (!state) {
      // Missing state parameter (CSRF protection)
      navigate(`${ROUTES.LOGIN}?error=missing_code`);
      return;
    }

    // Call OAuth mutation with code and state
    githubOAuthMutation.mutate(
      { code, state },
      {
        onSuccess: async () => {
          // Fetch user data and redirect to dashboard
          await fetchUser();
          navigate(ROUTES.DASHBOARD);
        },
        onError: () => {
          // Authentication failed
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
              <AlertDescription>
                {parseApiError(githubOAuthMutation.error)}
              </AlertDescription>
            </Alert>
          ) : (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
