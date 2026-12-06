export const ASIN_PATTERN = /^[A-Z0-9]{10}$/;

export type CatalogObservationStatus =
  | "available"
  | "missing"
  | "mismatch"
  | "temporary_error"
  | "blocked"
  | "unknown";

export type CatalogObservation = {
  asin: string;
  status: CatalogObservationStatus;
  verifiedAsin?: string;
  detail?: string;
};

export type CatalogHealthState = {
  asin: string;
  productStatus: "active" | "hidden" | "archived";
  lastObservation?: CatalogObservationStatus;
  consecutiveConfirmedInvalid: number;
};

export type CatalogHealthDecision = CatalogObservation & {
  action: "none" | "quarantine" | "restore";
  nextConsecutiveConfirmedInvalid: number;
  reason: string;
};

const CONFIRMED_INVALID = new Set<CatalogObservationStatus>([
  "missing",
  "mismatch",
]);

/**
 * Decide catalog mutations without doing I/O. Missing/mismatched listings need
 * two consecutive authoritative confirmations; blocks and transport failures
 * never count as evidence that a product disappeared.
 */
export function decideCatalogHealth(
  observation: CatalogObservation,
  state?: CatalogHealthState,
  confirmationThreshold = 2
): CatalogHealthDecision {
  const asin = observation.asin.trim().toUpperCase();
  const currentStatus = state?.productStatus || "active";

  if (!ASIN_PATTERN.test(asin)) {
    return {
      ...observation,
      asin,
      status: "mismatch",
      action: "quarantine",
      nextConsecutiveConfirmedInvalid: confirmationThreshold,
      reason: "Catalog ASIN is structurally invalid.",
    };
  }

  if (observation.status === "available") {
    return {
      ...observation,
      asin,
      action: currentStatus === "hidden" &&
        state?.lastObservation && CONFIRMED_INVALID.has(state.lastObservation)
        ? "restore"
        : "none",
      nextConsecutiveConfirmedInvalid: 0,
      reason: "Authorized catalog source verified the same ASIN.",
    };
  }

  if (CONFIRMED_INVALID.has(observation.status)) {
    const sameFailure = state?.lastObservation === observation.status;
    const count = sameFailure
      ? (state?.consecutiveConfirmedInvalid || 0) + 1
      : 1;
    return {
      ...observation,
      asin,
      action: count >= confirmationThreshold && currentStatus === "active"
        ? "quarantine"
        : "none",
      nextConsecutiveConfirmedInvalid: count,
      reason: count >= confirmationThreshold
        ? `Confirmed ${observation.status} ${count} consecutive times.`
        : `Awaiting another authoritative ${observation.status} confirmation.`,
    };
  }

  return {
    ...observation,
    asin,
    action: "none",
    nextConsecutiveConfirmedInvalid: state?.consecutiveConfirmedInvalid || 0,
    reason: "Temporary, blocked, or inconclusive responses do not change visibility.",
  };
}

export function canonicalAmazonUrl(asin: string, affiliateTag: string): string {
  return `https://www.amazon.com/dp/${asin.toUpperCase()}?tag=${encodeURIComponent(affiliateTag)}&linkCode=ll1`;
}

export function isNewYorkHour(date: Date, hour: number): boolean {
  const value = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    hourCycle: "h23",
  }).format(date);
  return Number(value) === hour;
}
