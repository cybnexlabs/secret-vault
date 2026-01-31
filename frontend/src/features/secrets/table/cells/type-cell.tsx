import { Badge } from "@/components/ui/badge";
import type { CellContext } from "@tanstack/react-table";
import type { DisplaySecret } from "../types";

export function TypeCell<T extends DisplaySecret>() {
  return (info: CellContext<T, unknown>) => {
    const secret = info.row.original;
    const type = secret.key_type || "Token";
    return <Badge variant="secondary">{type}</Badge>;
  };
}
