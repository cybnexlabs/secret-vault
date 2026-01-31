import { formatRelativeTime } from "@/lib/format-helpers";
import type { CellContext } from "@tanstack/react-table";
import type { DisplaySecret } from "../types";

type DateField = "last_rotated_at" | "expires_at";

function formatExpiresInDays(days: number | null): string {
  if (days == null) return "No expiry";
  if (days < 0) return "Expired";
  return `${days} days`;
}

export function DateCell<T extends DisplaySecret>(field: DateField, isExpiresIn?: boolean) {
  return (info: CellContext<T, unknown>) => {
    const secret = info.row.original;

    if (isExpiresIn) {
      const expiresIn = formatExpiresInDays(secret.expires_in_days);
      return <div className="text-muted-foreground text-sm">{expiresIn}</div>;
    }

    // For "Last Rotated" column
    const date = secret[field];
    if (!date) {
      return <div className="text-muted-foreground text-sm">Never</div>;
    }

    const formatted = formatRelativeTime(date);
    return <div className="text-muted-foreground text-sm">{formatted}</div>;
  };
}
