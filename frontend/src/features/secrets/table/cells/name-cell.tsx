import type { CellContext } from "@tanstack/react-table";
import type { DisplaySecret } from "../types";

export function NameCell<T extends DisplaySecret>() {
  return (info: CellContext<T, unknown>) => {
    const secret = info.row.original;
    return <div className="font-medium">{secret.name}</div>;
  };
}
