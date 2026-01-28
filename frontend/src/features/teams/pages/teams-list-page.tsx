import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Users, Plus, Crown, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useTeams, useCreateTeam, useTeamStats } from "@/features/teams/hooks/use-teams";
import {
  TeamFormSchema,
  type TeamFormValues,
  type TeamResponse,
} from "@/features/teams/schemas/team";
import { ErrorAlert } from "@/components/common/error-alert";
import { parseApiError } from "@/lib/error-helpers";

interface TeamCardProps {
  team: TeamResponse;
  onNavigate: (path: string) => void;
  getPlanBadge: (plan?: "Free" | "Pro" | "Enterprise") => React.ReactElement;
}

function TeamCard({ team, onNavigate, getPlanBadge }: TeamCardProps) {
  const { data: statsData, isLoading: statsLoading } = useTeamStats(team.id);

  return (
    <Card
      className="hover:border-primary cursor-pointer transition-colors"
      onClick={() => onNavigate(`/teams/${team.id}`)}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {team.name}
          </CardTitle>
          {getPlanBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : (statsData?.members_count ?? "-")}
            </div>
            <div className="text-muted-foreground text-sm">Members</div>
          </div>
          <div>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : (statsData?.secrets_count ?? "-")}
            </div>
            <div className="text-muted-foreground text-sm">Secrets</div>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(`/teams/${team.id}`);
          }}
        >
          Manage Team
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

export function TeamsListPage() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useTeams();
  const teams = data?.data || [];
  const createTeamMutation = useCreateTeam();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const form = useForm<TeamFormValues>({
    resolver: zodResolver(TeamFormSchema),
    defaultValues: {
      name: "",
      description: "",
    },
    mode: "onBlur",
  });

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      form.reset();
    }
    setIsCreateModalOpen(isOpen);
  };

  const onSubmit = (data: TeamFormValues) => {
    createTeamMutation.mutate(
      { name: data.name, description: data.description || null },
      {
        onSuccess: () => {
          toast.success(`Team "${data.name}" created successfully`);
          handleOpenChange(false);
        },
        onError: (error) => {
          toast.error(parseApiError(error));
        },
      }
    );
  };

  const getPlanBadge = (plan?: "Free" | "Pro" | "Enterprise") => {
    switch (plan) {
      case "Enterprise":
        return (
          <Badge className="border-purple-500/20 bg-purple-500/10 text-purple-500">
            <Crown className="mr-1 h-3 w-3" />
            Enterprise
          </Badge>
        );
      case "Pro":
        return (
          <Badge className="bg-primary/10 text-primary border-primary/20">
            <Crown className="mr-1 h-3 w-3" />
            Pro
          </Badge>
        );
      default:
        return <Badge variant="secondary">Free</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Teams</h1>
            <p className="text-muted-foreground text-sm">
              Manage your teams and collaborate with others
            </p>
          </div>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            New Team
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Skeleton className="h-8 w-12" />
                    <Skeleton className="mt-1 h-4 w-16" />
                  </div>
                  <div>
                    <Skeleton className="h-8 w-12" />
                    <Skeleton className="mt-1 h-4 w-16" />
                  </div>
                </div>
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Treat 404 as "no teams" instead of an error
  const is404 =
    error &&
    "response" in error &&
    (error as { response?: { status?: number } }).response?.status === 404;

  if (error && !is404) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold">Teams</h1>
            <p className="text-muted-foreground text-sm">
              Manage your teams and collaborate with others
            </p>
          </div>
        </div>
        <ErrorAlert error={error} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Teams</h1>
          <p className="text-muted-foreground text-sm">
            Manage your teams and collaborate with others
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          New Team
        </Button>
      </div>

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="bg-primary/10 mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <Users className="text-primary h-8 w-8" />
          </div>
          <h3 className="mb-2 text-lg font-semibold">No teams yet</h3>
          <p className="text-muted-foreground mb-4 max-w-md">
            Create your first team to start collaborating and managing secrets together.
          </p>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Team
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team: TeamResponse) => (
            <TeamCard key={team.id} team={team} onNavigate={navigate} getPlanBadge={getPlanBadge} />
          ))}
        </div>
      )}

      {/* Create Team Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Team</DialogTitle>
            <DialogDescription>Create a new team to collaborate with others</DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., My Company" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Brief description of your team" rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleOpenChange(false)}
                  disabled={createTeamMutation.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createTeamMutation.isPending}>
                  {createTeamMutation.isPending ? "Creating..." : "Create Team"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
