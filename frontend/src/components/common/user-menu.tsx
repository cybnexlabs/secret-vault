import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/features/auth/hooks/use-auth";
import { authStore } from "@/features/auth/stores/auth-store";
import { ROUTES } from "@/router/routes";
import { LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function UserMenu() {
  const { user } = authStore();
  const navigate = useNavigate();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    // Clear auth state first
    authStore.getState().logout();

    // Then call logout API and navigate
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        navigate(ROUTES.LOGIN, { replace: true });
      },
    });
  };

  const getInitials = (text: string) => {
    return text.charAt(0).toUpperCase();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Avatar className="h-8 w-8 cursor-pointer">
          <AvatarFallback>
            {user?.username ? (
              getInitials(user.username)
            ) : user?.email ? (
              getInitials(user.email)
            ) : (
              <User className="h-4 w-4" />
            )}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">{user?.username || user?.email}</p>
            {user?.username && <p className="text-muted-foreground text-xs">{user?.email}</p>}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate(ROUTES.SETTINGS)}>
          <User className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
