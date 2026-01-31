import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CellContext } from "@tanstack/react-table";
import { MoreVertical } from "lucide-react";
import type { ActionItem, DisplaySecret } from "../types";

export function createActionsCell<T extends DisplaySecret>(getActions: (item: T) => ActionItem[]) {
  return (info: CellContext<T, unknown>) => {
    const item = info.row.original;
    const actions = getActions(item);

    return (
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
              className={
                action.variant === "destructive" ? "text-destructive focus:text-destructive" : ""
              }
            >
              {action.icon}
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };
}
