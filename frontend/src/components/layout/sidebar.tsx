import { TeamSwitcher } from "@/components/common/team-switcher";
import { useUIStore } from "@/features/ui/stores/ui-store";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/router/routes";
import { Key, LayoutDashboard, ScrollText, Settings, Users } from "lucide-react";
import { NavLink } from "react-router-dom";

const navigation = [
  { name: "Dashboard", href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { name: "Secrets", href: ROUTES.SECRETS, icon: Key },
  { name: "Teams", href: ROUTES.TEAMS, icon: Users },
  { name: "Audit Logs", href: ROUTES.AUDIT_LOGS, icon: ScrollText },
  { name: "Settings", href: ROUTES.SETTINGS, icon: Settings },
];

interface SidebarContentProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarContent({ collapsed = false, onNavigate }: SidebarContentProps) {
  return (
    <>
      <div className="p-4">
        <TeamSwitcher collapsed={collapsed} />
      </div>
      <nav className="flex-1 space-y-1 p-2">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={onNavigate}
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
            {!collapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export function Sidebar() {
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);

  return (
    <aside
      className={cn(
        "bg-card hidden flex-col border-r transition-all duration-300 md:flex",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      <SidebarContent collapsed={sidebarCollapsed} />
    </aside>
  );
}
