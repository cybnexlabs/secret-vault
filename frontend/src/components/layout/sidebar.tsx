import { NavLink } from "react-router-dom";
import { LayoutDashboard, Key, Users, ScrollText, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/router/routes";
import { TeamSwitcher } from "@/components/common/team_switcher";
import { useUIStore } from "@/features/ui/stores/ui_store";

const navigation = [
  { name: "Dashboard", href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { name: "Secrets", href: ROUTES.SECRETS, icon: Key },
  { name: "Teams", href: ROUTES.TEAMS, icon: Users },
  { name: "Audit Logs", href: ROUTES.AUDIT_LOGS, icon: ScrollText },
  { name: "Settings", href: ROUTES.SETTINGS, icon: Settings },
];

export function Sidebar() {
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);

  return (
    <aside
      className={cn(
        "bg-card flex flex-col border-r transition-all duration-300",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="p-4">
        <TeamSwitcher collapsed={sidebarCollapsed} />
      </div>
      <nav className="flex-1 space-y-1 p-2">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )
            }
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!sidebarCollapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
