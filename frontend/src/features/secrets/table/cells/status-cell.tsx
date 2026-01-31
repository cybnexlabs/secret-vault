import { Badge } from "@/components/ui/badge";
import type { CellContext } from "@tanstack/react-table";
import type { DisplaySecret } from "../types";

export function StatusCell<T extends DisplaySecret>() {
  return (info: CellContext<T, unknown>) => {
    const secret = info.row.original;

    switch (secret.status) {
      case "active":
        return <Badge className="bg-accent text-accent-foreground">Active</Badge>;
      case "expiring-soon":
        return <Badge className="bg-yellow-500 text-white">Expiring Soon</Badge>;
      case "expired":
        return <Badge className="bg-destructive text-destructive-foreground">Expired</Badge>;
    }
  };
}
