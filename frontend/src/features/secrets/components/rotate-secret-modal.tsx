import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RefreshCw, AlertTriangle } from "lucide-react";
import { useRotateSecret } from "../hooks/use-secrets";
import { toast } from "sonner";
import { parseApiError } from "@/lib/error-helpers";

interface RotateSecretModalProps {
  secretId: number;
  secretName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RotateSecretModal({
  secretId,
  secretName,
  open,
  onOpenChange,
}: RotateSecretModalProps) {
  const [newValue, setNewValue] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const rotateMutation = useRotateSecret(secretId);

  const handleGenerateRandom = () => {
    // Generate a random secure string
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    const length = 32;
    let result = "";
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      result += chars[array[i] % chars.length];
    }
    setNewValue(result);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newValue) {
      toast.error("Please enter a new value");
      return;
    }

    if (!confirmed) {
      toast.error("Please confirm that you want to rotate this secret");
      return;
    }

    rotateMutation.mutate(newValue, {
      onSuccess: () => {
        toast.success("Secret rotated successfully");
        onOpenChange(false);
        // Reset form
        setNewValue("");
        setConfirmed(false);
      },
      onError: (error) => {
        toast.error(parseApiError(error));
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Rotate Secret</DialogTitle>
          <DialogDescription>
            Replace the current value of "{secretName}" with a new value. The old value will be
            preserved in version history.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Rotating a secret will immediately update its value. Make sure to update all systems
                using this secret to avoid service disruptions.
              </AlertDescription>
            </Alert>

            <div className="grid gap-2">
              <Label htmlFor="newValue">New Value</Label>
              <div className="flex gap-2">
                <Input
                  id="newValue"
                  type="password"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Enter new secret value"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleGenerateRandom}
                  title="Generate random value"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="confirm"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="h-4 w-4"
              />
              <Label htmlFor="confirm" className="cursor-pointer text-sm">
                I understand that this will immediately update the secret value
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={rotateMutation.isPending || !newValue || !confirmed}
              variant="default"
            >
              {rotateMutation.isPending ? "Rotating..." : "Rotate Secret"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
