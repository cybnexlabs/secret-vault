import { memo } from "react";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";
import { formatRelativeTime } from "@/lib/format-helpers";
import type { ActionItem, DisplaySecret } from "../table/types";

function getStatusBadge(status: "active" | "expiring-soon" | "expired") {
  switch (status) {
    case "active":
      return <Badge className="bg-accent text-accent-foreground">Active</Badge>;
    case "expiring-soon":
      return <Badge className="bg-yellow-500 text-white">Expiring Soon</Badge>;
    case "expired":
      return <Badge className="bg-destructive text-destructive-foreground">Expired</Badge>;
  }
}

export const SecretRow = memo(function SecretRow({
  secret,
  actions,
  onNavigate,
}: {
  secret: DisplaySecret;
  actions: ActionItem[];
  onNavigate: () => void;
}) {
  return (
    <TableRow className="group hover:bg-muted/50 cursor-pointer" onClick={onNavigate}>
      <TableCell className="min-w-[150px] font-medium">{secret.name}</TableCell>
      <TableCell className="min-w-[100px]">
        <Badge variant="secondary">{secret.key_type || "Token"}</Badge>
      </TableCell>
      <TableCell className="text-muted-foreground min-w-[150px] text-sm">
        {secret.last_rotated_at ? formatRelativeTime(secret.last_rotated_at) : "Never"}
      </TableCell>
      <TableCell className="text-muted-foreground min-w-[130px] text-sm">
        {secret.expires_in_days != null
          ? secret.expires_in_days === 0 && secret.status === "expired"
            ? "Expired"
            : `${secret.expires_in_days} days`
          : "No expiry"}
      </TableCell>
      <TableCell className="min-w-[120px]">{getStatusBadge(secret.status)}</TableCell>
      <TableCell
        onClick={(e) => e.stopPropagation()}
        className="bg-card group-hover:bg-muted/50 sticky right-0 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.1)]"
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {actions.map((action, idx) => (
              <DropdownMenuItem
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  action.onClick();
                }}
                className={`cursor-pointer ${
                  action.variant === "destructive" ? "text-destructive focus:text-destructive" : ""
                }`}
              >
                {action.icon}
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
});
