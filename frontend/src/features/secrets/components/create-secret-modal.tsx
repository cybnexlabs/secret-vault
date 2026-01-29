import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Shuffle, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { secretsApi } from "../api/secrets-api";
import { parseApiError } from "@/lib/error-helpers";
import { SecretFormSchema, type SecretFormValues } from "@/features/secrets/schemas/secret";
import { useTeams } from "@/features/teams/hooks/use-teams";
import { useTeamStore } from "@/features/teams/stores/team-store";
import type { TeamResponse } from "@/features/teams/schemas";

interface CreateSecretData {
  name: string;
  value: string;
  type: string;
  team: string;
  autoRotate: string | null;
  permissions: {
    read: boolean;
    write: boolean;
    rotate: boolean;
  };
}

interface CreateSecretModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateSecret: (data: CreateSecretData) => void;
}

export function CreateSecretModal({ open, onOpenChange, onCreateSecret }: CreateSecretModalProps) {
  const [showValue, setShowValue] = useState(false);
  const { data: teamsData } = useTeams();
  const teams = teamsData?.data || [];
  const currentTeam = useTeamStore((s) => s.currentTeam);

  const form = useForm<SecretFormValues>({
    resolver: zodResolver(SecretFormSchema),
    defaultValues: {
      name: "",
      value: "",
      type: "API Key",
      team: currentTeam?.id.toString() || "",
      autoRotate: false,
      rotationDays: "90",
      permissions: {
        read: true,
        write: false,
        rotate: false,
      },
    },
    mode: "onBlur",
  });

  const autoRotate = useWatch({ control: form.control, name: "autoRotate" });

  // Update team field when currentTeam changes or modal opens
  useEffect(() => {
    if (open && currentTeam) {
      form.setValue("team", currentTeam.id.toString());
    }
  }, [open, currentTeam, form]);

  const generateRandomValue = async () => {
    try {
      const response = await secretsApi.generateRandom();
      form.setValue("value", response.data.value);
    } catch (error) {
      toast.error(parseApiError(error));
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      form.reset();
      setShowValue(false);
    }
    onOpenChange(isOpen);
  };

  const onSubmit = (data: SecretFormValues) => {
    onCreateSecret({
      name: data.name,
      value: data.value,
      type: data.type,
      team: data.team,
      autoRotate: data.autoRotate ? data.rotationDays : null,
      permissions: data.permissions,
    });
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Secret</DialogTitle>
          <DialogDescription>
            Add a new secret to your vault. All values are encrypted at rest.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-6">
            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., GitHub API Key" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Value */}
            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Value *</FormLabel>
                    <Button type="button" variant="ghost" size="sm" onClick={generateRandomValue}>
                      <Shuffle className="mr-2 h-4 w-4" />
                      Generate Random
                    </Button>
                  </div>
                  <FormControl>
                    <div className="relative">
                      <Textarea
                        placeholder="Enter secret value..."
                        className="pr-10 font-mono"
                        rows={3}
                        {...field}
                        value={showValue ? field.value : field.value.replace(/./g, "•")}
                        onChange={(e) => {
                          if (showValue) {
                            field.onChange(e);
                          }
                        }}
                        onFocus={() => setShowValue(true)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => setShowValue(!showValue)}
                      >
                        {showValue ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Type */}
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="API Key">API Key</SelectItem>
                      <SelectItem value="Password">Password</SelectItem>
                      <SelectItem value="Token">Token</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Team */}
            <FormField
              control={form.control}
              name="team"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Team</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a team" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {teams.length === 0 ? (
                        <SelectItem value="" disabled>
                          No teams available
                        </SelectItem>
                      ) : (
                        teams.map((team: TeamResponse) => (
                          <SelectItem key={team.id} value={team.id.toString()}>
                            {team.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Auto-rotate */}
            <FormField
              control={form.control}
              name="autoRotate"
              render={({ field }) => (
                <FormItem className="border-border bg-card/50 flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Auto-rotate</FormLabel>
                    <FormDescription>
                      Automatically rotate this secret on a schedule
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            {autoRotate && (
              <FormField
                control={form.control}
                name="rotationDays"
                render={({ field }) => (
                  <FormItem className="pl-4">
                    <FormLabel>Rotation Interval</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="30">Every 30 days</SelectItem>
                        <SelectItem value="90">Every 90 days</SelectItem>
                        <SelectItem value="180">Every 180 days</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Permissions */}
            <div className="space-y-3">
              <FormLabel>Permissions</FormLabel>
              <div className="space-y-2 pl-4">
                <FormField
                  control={form.control}
                  name="permissions.read"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-y-0 space-x-2">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="cursor-pointer text-sm font-normal">
                        Read access
                      </FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="permissions.write"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-y-0 space-x-2">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="cursor-pointer text-sm font-normal">
                        Write access
                      </FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="permissions.rotate"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-y-0 space-x-2">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="cursor-pointer text-sm font-normal">
                        Rotate access
                      </FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="border-border flex justify-end gap-3 border-t pt-4">
              <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Secret</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
