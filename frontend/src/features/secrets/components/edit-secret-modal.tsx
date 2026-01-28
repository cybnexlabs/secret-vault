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
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { useUpdateSecret } from "../hooks/use-secrets";
import { toast } from "sonner";
import { parseApiError } from "@/lib/error-helpers";

interface EditSecretModalProps {
  secret: {
    id: number;
    key: string;
    description?: string | null;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditSecretModal({ secret, open, onOpenChange }: EditSecretModalProps) {
  const [name, setName] = useState(secret.key);
  const [value, setValue] = useState("");
  const [description, setDescription] = useState(secret.description || "");
  const [changeReason, setChangeReason] = useState("");

  const updateMutation = useUpdateSecret(secret.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const updateData: Record<string, string> = {};
    if (name !== secret.key) {
      updateData.key = name;
    }
    if (value) {
      updateData.value = value;
    }
    if (description !== (secret.description || "")) {
      updateData.description = description;
    }

    if (Object.keys(updateData).length === 0) {
      toast.info("No changes to save");
      return;
    }

    updateMutation.mutate(updateData, {
      onSuccess: () => {
        toast.success("Secret updated successfully");
        onOpenChange(false);
        // Reset form
        setValue("");
        setChangeReason("");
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
          <DialogTitle>Edit Secret</DialogTitle>
          <DialogDescription>
            Update the secret details. A new version will be created if you change the value.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="SECRET_NAME"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="value">
                Value <span className="text-muted-foreground text-sm">(optional - leave empty to keep current)</span>
              </Label>
              <Input
                id="value"
                type="password"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Leave empty to keep current value"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description"
                rows={3}
              />
            </div>

            {value && (
              <>
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Changing the value will create a new version of this secret. You can rollback to previous
                    versions if needed.
                  </AlertDescription>
                </Alert>

                <div className="grid gap-2">
                  <Label htmlFor="reason">
                    Change Reason <span className="text-muted-foreground text-sm">(optional)</span>
                  </Label>
                  <Input
                    id="reason"
                    value={changeReason}
                    onChange={(e) => setChangeReason(e.target.value)}
                    placeholder="Why are you updating this secret?"
                  />
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
