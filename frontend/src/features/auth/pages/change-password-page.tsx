import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ROUTES } from "@/router/routes";
import { Lock, Loader2, AlertCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useResetPassword } from "@/features/auth/hooks/use-auth";
import { parseApiError } from "@/lib/error-helpers";
import { toast } from "sonner";
import { ChangePasswordFormSchema, type ChangePasswordFormValues } from "@/features/auth/schemas/auth";

export function ChangePasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetPasswordMutation = useResetPassword();

  // Extract OTP from URL params (supports both 'otp' and 'token' params)
  const otpFromParams = useMemo(() => {
    return searchParams.get("otp") || searchParams.get("token") || "";
  }, [searchParams]);

  // Derive OTP state - only valid if exactly 6 characters
  const otpFromUrl = useMemo(() => {
    return otpFromParams.length === 6 ? otpFromParams : "";
  }, [otpFromParams]);

  const isValidOtp = useMemo(() => {
    return otpFromParams.length === 6;
  }, [otpFromParams]);

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(ChangePasswordFormSchema),
    defaultValues: {
      otp: otpFromUrl,
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onBlur",
  });

  const onSubmit = (data: ChangePasswordFormValues) => {
    resetPasswordMutation.mutate(
      { token: data.otp, new_password: data.newPassword },
      {
        onSuccess: () => {
          toast.success("Password changed successfully! Please login with your new password.");
          navigate(ROUTES.LOGIN);
        },
        onError: (error) => {
          toast.error(parseApiError(error));
        },
      }
    );
  };

  // If OTP is present in URL but invalid, show error
  const hasInvalidOtp = otpFromParams.length > 0 && !isValidOtp;

  if (hasInvalidOtp) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <div className="bg-destructive flex h-10 w-10 items-center justify-center rounded-lg">
                <AlertCircle className="text-destructive-foreground h-6 w-6" />
              </div>
              <h1 className="text-foreground text-2xl font-semibold">SecretVault</h1>
            </div>
            <CardTitle>Invalid Reset Link</CardTitle>
            <CardDescription>
              The password reset link is invalid or has expired.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}
              className="w-full cursor-pointer"
              variant="secondary"
            >
              Request new reset link
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
          <CardTitle>Change your password</CardTitle>
          <CardDescription>Enter your new password below</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!otpFromUrl && (
            <Alert className="border-blue-500/50 bg-blue-500/10">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please enter the 6-digit code from your email along with your new password.
              </AlertDescription>
            </Alert>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {!otpFromUrl && (
                <FormField
                  control={form.control}
                  name="otp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reset Code (OTP)</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Enter 6-digit code"
                          maxLength={6}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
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
                variant="secondary"
                disabled={resetPasswordMutation.isPending}
              >
                {resetPasswordMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Change password
              </Button>
            </form>
          </Form>
          <p className="text-muted-foreground text-center text-sm">
            Remember your password?{" "}
            <a href={ROUTES.LOGIN} className="text-primary hover:underline cursor-pointer">
              Sign in
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
