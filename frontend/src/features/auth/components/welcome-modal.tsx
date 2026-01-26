import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PartyPopper, Shield, Key, Users } from "lucide-react";
import { useWelcomeStore } from "@/features/auth/stores/welcome-store";
import { useAuthStore } from "@/features/auth/stores/auth-store";

export function WelcomeModal() {
  const [open, setOpen] = useState(false);
  const { hasSeenWelcome, markWelcomeAsSeen } = useWelcomeStore();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    // Show welcome modal on first login only
    if (isAuthenticated && !hasSeenWelcome && user) {
      // Small delay to ensure smooth UX after login
      const timer = setTimeout(() => {
        setOpen(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, hasSeenWelcome, user]);

  const handleClose = () => {
    setOpen(false);
    markWelcomeAsSeen();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <PartyPopper className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="text-center text-2xl">Welcome to SecretVault!</DialogTitle>
          <DialogDescription className="text-center">
            Your secure secrets management platform is ready. Here's what you can do:
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">Secure Storage</h4>
              <p className="text-muted-foreground text-sm">
                Store API keys, passwords, and credentials with AES-256 encryption
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Key className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">Easy Access</h4>
              <p className="text-muted-foreground text-sm">
                Retrieve secrets programmatically via our API or web interface
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">Team Collaboration</h4>
              <p className="text-muted-foreground text-sm">
                Share secrets securely with your team and manage permissions
              </p>
            </div>
          </div>
        </div>
        <Button onClick={handleClose} className="w-full cursor-pointer">
          Get Started
        </Button>
      </DialogContent>
    </Dialog>
  );
}
