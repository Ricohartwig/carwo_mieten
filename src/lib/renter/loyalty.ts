import type { LoyaltyOffer } from "@/types/database";

/** Aktuelle Zeit als Instant. */
export function nowMs(now = new Date()): number {
  return now.getTime();
}

/**
 * Interpretiert booking.end_date (YYYY-MM-DD) als Rückgabe-Ende
 * 23:59:59.999 in Europe/Berlin.
 */
export function bookingReturnInstantMs(endDateIso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endDateIso)) return null;
  // Europe/Berlin offset über Intl ermitteln
  const probe = new Date(`${endDateIso}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Berlin",
    timeZoneName: "shortOffset",
  }).formatToParts(probe);
  const tzName = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT+1";
  const match = tzName.match(/GMT([+-]\d{1,2})(?::?(\d{2}))?/i);
  const hours = match ? Number(match[1]) : 1;
  const minutes = match?.[2] ? Number(match[2]) : 0;
  const offsetMinutes = hours * 60 + Math.sign(hours || 1) * minutes;
  // end of day Berlin = 23:59:59.999 local → UTC
  const [y, m, d] = endDateIso.split("-").map(Number);
  const utcMs =
    Date.UTC(y!, m! - 1, d!, 23, 59, 59, 999) - offsetMinutes * 60_000;
  return utcMs;
}

export function isLoyaltyOfferInWindow(
  offer: Pick<LoyaltyOffer, "hours_before_return" | "is_active">,
  endDateIso: string,
  now = new Date(),
): boolean {
  if (!offer.is_active) return false;
  const returnMs = bookingReturnInstantMs(endDateIso);
  if (returnMs == null) return false;
  const openMs = returnMs - offer.hours_before_return * 60 * 60 * 1000;
  const t = nowMs(now);
  return t >= openMs && t <= returnMs;
}

export function pickActiveLoyaltyOffer(
  offers: LoyaltyOffer[],
  endDateIso: string,
  dismissedOfferIds: Set<string>,
  now = new Date(),
): LoyaltyOffer | null {
  const candidates = offers
    .filter(
      (offer) =>
        !dismissedOfferIds.has(offer.id) &&
        isLoyaltyOfferInWindow(offer, endDateIso, now),
    )
    .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title, "de"));
  return candidates[0] ?? null;
}
