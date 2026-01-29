import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ROUTES } from "@/router/routes";
import { Github, Loader2, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRegister, useMe } from "@/features/auth/hooks/use-auth";
import { parseApiError } from "@/lib/error-helpers";
import { toast } from "sonner";
import { SignupFormSchema, type SignupFormValues } from "@/features/auth/schemas/auth";
import { getApiBaseUrl } from "@/api/client";
import { PasswordRequirements } from "@/features/auth/components/password-requirements";

export function SignupPage() {
  const navigate = useNavigate();
  const registerMutation = useRegister();
  const { refetch: fetchUser } = useMe();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(SignupFormSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onBlur",
  });

  const passwordValue = useWatch({
    control: form.control,
    name: "password",
  });

  const handleGithubSignup = () => {
    // Redirect to backend authorize endpoint, which will redirect to GitHub
    window.location.href = `${getApiBaseUrl()}/auth/github/authorize`;
  };

  const onSubmit = (data: SignupFormValues) => {
    registerMutation.mutate(data, {
      onSuccess: async () => {
        await fetchUser();
        toast.success("Account created successfully!");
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
          <CardTitle>Create your account</CardTitle>
          <CardDescription>Developer-first secrets management</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            className="w-full cursor-pointer"
            variant="outline"
            size="lg"
            onClick={handleGithubSignup}
          >
            <Github className="mr-2 h-5 w-5" />
            Sign up with GitHub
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
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="johndoe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Create a strong password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <PasswordRequirements password={passwordValue} />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Re-enter your password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full cursor-pointer"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create account
              </Button>
            </form>
          </Form>

          <p className="text-muted-foreground text-center text-sm">
            Already have an account?{" "}
            <a href={ROUTES.LOGIN} className="text-primary hover:underline">
              Sign in
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
