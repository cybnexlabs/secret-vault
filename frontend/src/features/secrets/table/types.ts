import type { ReactNode } from "react";

export interface DisplaySecret {
  id: number;
  name: string;
  key_type: string | null;
  last_rotated_at: string | null;
  created_at: string;
  expires_at: string | null;
  expires_in_days: number | null;
  status: "active" | "expiring-soon" | "expired";
}

export interface ActionItem {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  variant?: "default" | "destructive";
}

export interface SecretsTableProps {
  data: DisplaySecret[];
  isLoading: boolean;
  isLoadingMore?: boolean;
  isFinished?: boolean;
  onInfinityScroll?: () => Promise<void>;
  cardClassName?: string;
  title?: ReactNode;
  action?: ReactNode;
  emptyState?: ReactNode;
  getActions: (secret: DisplaySecret) => ActionItem[];
  onSort?: (field: "last_rotated_at" | "expires_at", order: "asc" | "desc") => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface TableMobileProps {
  data: DisplaySecret[];
  renderItem: (item: DisplaySecret, actions: ActionItem[]) => ReactNode;
  getActions: (item: DisplaySecret) => ActionItem[];
  getItemKey: (item: DisplaySecret) => number;
  isLoading: boolean;
  isLoadingMore?: boolean;
  isFinished?: boolean;
  onInfinityScroll?: () => Promise<void>;
  cardClassName?: string;
  title?: ReactNode;
  headerAction?: ReactNode;
  emptyState?: ReactNode;
}
