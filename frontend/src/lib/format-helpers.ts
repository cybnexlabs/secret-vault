import { formatDistanceToNow, parseISO, differenceInDays } from "date-fns";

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

/**
 * Calculate expiration time based on last rotation and rotation period
 * Note: Backend doesn't have rotation period yet, so this returns a default
 */
export function formatExpiresIn(
  lastRotated: string | null,
  rotationPeriodDays: number = 90
): string {
  if (!lastRotated) return "Never";

  try {
    const lastRotatedDate = parseISO(lastRotated);
    
    // Check if the date is valid
    if (isNaN(lastRotatedDate.getTime())) {
      return "Unknown";
    }
    
    const expirationDate = new Date(lastRotatedDate);
    expirationDate.setDate(expirationDate.getDate() + rotationPeriodDays);

    const daysUntilExpiration = differenceInDays(expirationDate, new Date());

    if (daysUntilExpiration < 0) {
      return "Expired";
    }

    return `${daysUntilExpiration} days`;
  } catch {
    return "Unknown";
  }
}

/**
 * Calculate secret status based on last rotation and rotation period
 */
export function calculateSecretStatus(
  lastRotated: string | null,
  rotationPeriodDays: number = 90
): "active" | "expiring-soon" | "expired" {
  if (!lastRotated) return "active";

  try {
    const lastRotatedDate = parseISO(lastRotated);
    
    // Check if the date is valid
    if (isNaN(lastRotatedDate.getTime())) {
      return "active";
    }
    
    const expirationDate = new Date(lastRotatedDate);
    expirationDate.setDate(expirationDate.getDate() + rotationPeriodDays);

    const daysUntilExpiration = differenceInDays(expirationDate, new Date());

    if (daysUntilExpiration < 0) {
      return "expired";
    }

    if (daysUntilExpiration <= 30) {
      return "expiring-soon";
    }

    return "active";
  } catch {
    return "active";
  }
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
