import { formatDistanceToNow, parseISO } from "date-fns";

/**
 * Format an ISO date string to relative time (e.g., "2 days ago")
 */
export function formatRelativeTime(isoDate: string | null): string {
  if (!isoDate) return "Never";

  try {
    const date = parseISO(isoDate);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return "Unknown";
  }
}

const EXPIRY_PRESETS = ["30", "60", "90", "180"] as const;

/**
 * Convert an expiry preset ("30", "60", "90", "180") to an ISO date string, or null for "none".
 */
export function computeExpiresAt(preset: string): string | null {
  if (preset === "none") return null;
  return new Date(Date.now() + Number(preset) * 86400000).toISOString();
}

/**
 * Infer the closest expiry preset from an expires_at date string.
 */
export function inferExpiryPreset(expiresAt: string | null): string {
  if (!expiresAt) return "none";
  const days = Math.round((new Date(expiresAt).getTime() - Date.now()) / 86400000);
  return EXPIRY_PRESETS.reduce((prev, curr) =>
    Math.abs(Number(curr) - days) < Math.abs(Number(prev) - days) ? curr : prev
  );
}

/**
 * Infer secret type from the key name
 */
export function inferSecretType(key: string): "API Key" | "Password" | "Token" {
  const lowerKey = key.toLowerCase();

  if (lowerKey.includes("api") || lowerKey.includes("key")) {
    return "API Key";
  }

  if (lowerKey.includes("token") || lowerKey.includes("access")) {
    return "Token";
  }

  return "Password";
}
