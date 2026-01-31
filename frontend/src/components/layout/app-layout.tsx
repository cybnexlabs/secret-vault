import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar, SidebarContent } from "./sidebar";
import { Header } from "./header";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useMe } from "@/features/auth/hooks/use-auth";

export function AppLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  // Fetch user data on mount (if authenticated)
  useMe();

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar — only render on non-mobile */}
      {!isMobile && <Sidebar />}

      {/* Mobile Sidebar */}
      {isMobile && (
        <Sheet open={isMobileSidebarOpen} onOpenChange={setIsMobileSidebarOpen}>
          <SheetContent
            side="left"
            className="bg-sidebar border-sidebar-border w-[280px] p-0"
            showCloseButton={false}
          >
            <div className="flex h-full flex-col">
              <SidebarContent onNavigate={() => setIsMobileSidebarOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onMenuClick={() => setIsMobileSidebarOpen(true)} isMobile={isMobile} />
        <main className="bg-background flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
