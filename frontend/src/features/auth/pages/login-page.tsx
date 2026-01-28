import { getApiBaseUrl } from "@/api/client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useLogin, useMe } from "@/features/auth/hooks/use-auth";
import { LoginFormSchema, type LoginFormValues } from "@/features/auth/schemas/auth";
import { parseApiError } from "@/lib/error-helpers";
import { ROUTES } from "@/router/routes";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Github, Loader2, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loginMutation = useLogin();
  const { refetch: fetchUser } = useMe();

  // Get error from URL query params
  const errorParam = searchParams.get("error");

  // Map error codes to user-friendly messages
  const getErrorMessage = (errorCode: string | null) => {
    switch (errorCode) {
      case "github_auth_denied":
        return "GitHub authentication was cancelled";
      case "github_auth_failed":
        return "GitHub authentication failed. Please try again.";
      case "missing_code":
        return "Invalid callback from GitHub";
      default:
        return null;
    }
  };

  const errorMessage = getErrorMessage(errorParam);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onBlur",
  });

  const handleGithubLogin = () => {
    // Redirect to backend authorize endpoint, which will redirect to GitHub
    window.location.href = `${getApiBaseUrl()}/auth/github/authorize`;
  };

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data, {
      onSuccess: async () => {
        await fetchUser();
        toast.success("Successfully logged in!");
        navigate(ROUTES.DASHBOARD);
      },
      onError: (error) => {
        toast.error(parseApiError(error));
      },
    });
  };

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
          <CardTitle>Sign in to your account</CardTitle>
          <CardDescription>Developer-first secrets management</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
          <Button
            className="w-full cursor-pointer"
            size="lg"
            variant="outline"
            onClick={handleGithubLogin}
          >
            <Github className="mr-2 h-5 w-5" />
            Sign in with GitHub
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="border-border w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card text-muted-foreground px-2">Or continue with</span>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@company.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Password</FormLabel>
                      <a
                        href={ROUTES.FORGOT_PASSWORD}
                        className="text-primary cursor-pointer text-sm hover:underline"
                      >
                        Forgot password?
                      </a>
                    </div>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full cursor-pointer"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign in
              </Button>
            </form>
          </Form>

          <p className="text-muted-foreground text-center text-sm">
            Don't have an account?{" "}
            <a href={ROUTES.SIGNUP} className="text-primary hover:underline">
              Sign up
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
