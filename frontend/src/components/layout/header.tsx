import { ThemeToggle } from "@/components/common/theme-toggle";
import { UserMenu } from "@/components/common/user-menu";
import { Button } from "@/components/ui/button";
import { useUIStore } from "@/features/ui/stores/ui-store";
import { Menu, Lock } from "lucide-react";

interface HeaderProps {
  onMenuClick?: () => void;
  isMobile?: boolean;
}

export function Header({ onMenuClick, isMobile = false }: HeaderProps) {
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);

  const handleMenuClick = () => {
    if (isMobile && onMenuClick) {
      // On mobile, open the Sheet drawer
      onMenuClick();
    } else {
      // On desktop, toggle collapse state
      toggleSidebar();
    }
  };

  return (
    <header className="bg-card flex h-16 items-center justify-between border-b px-4 md:px-6">
      <div className="flex items-center gap-4">
        {/* Show menu button on mobile (< lg) and desktop */}
        <Button variant="ghost" size="icon" onClick={handleMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
            <Lock className="text-primary-foreground h-5 w-5" />
          </div>
          <h1 className="text-foreground hidden text-lg font-semibold sm:block">SecureVault</h1>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
