import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ProfileFormSchema, type ProfileFormValues } from "../schemas/user-profile";
import { useUpdateProfile } from "../hooks/use-users";
import { useUsernameAvailability } from "../hooks/use-username-availability";
import { toast } from "sonner";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

interface ProfileFormProps {
  initialData?: {
    username?: string | null;
    github_username?: string | null;
    avatar_url?: string | null;
  };
}

export function ProfileForm({ initialData }: ProfileFormProps) {
  const updateProfile = useUpdateProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileFormSchema),
    defaultValues: {
      username: initialData?.username || "",
      github_username: initialData?.github_username || "",
      avatar_url: initialData?.avatar_url || "",
    },
  });

  const usernameValue = form.watch("username");
  const { data: usernameAvailability, isLoading: isCheckingUsername } =
    useUsernameAvailability(usernameValue);

  const isUsernameChanged = usernameValue !== initialData?.username;
  const showUsernameAvailability =
    isUsernameChanged && usernameValue && usernameValue.length >= 3;

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      await updateProfile.mutateAsync({
        username: data.username || null,
        github_username: data.github_username || null,
        avatar_url: data.avatar_url || null,
      });
      toast.success("Profile updated successfully");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update profile";
      toast.error(errorMessage);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input placeholder="johndoe" {...field} />
                  {showUsernameAvailability && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      {isCheckingUsername ? (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      ) : usernameAvailability?.available ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                  )}
                </div>
              </FormControl>
              <FormDescription>Your unique username (3-20 characters)</FormDescription>
              {showUsernameAvailability && !isCheckingUsername && (
                <p
                  className={`text-sm ${
                    usernameAvailability?.available ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {usernameAvailability?.available
                    ? "Username is available"
                    : "Username is already taken"}
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="github_username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>GitHub Username</FormLabel>
              <FormControl>
                <Input placeholder="octocat" {...field} />
              </FormControl>
              <FormDescription>Your GitHub username for integration purposes</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="avatar_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Avatar URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/avatar.jpg" {...field} />
              </FormControl>
              <FormDescription>URL to your profile picture</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={updateProfile.isPending}>
          {updateProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
      </form>
    </Form>
  );
}
