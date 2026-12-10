/** Freikilometer je Buchungstag (Nacht) laut CarWo. */
export const FREE_KM_PER_BOOKING_DAY = 250;

/**
 * „Kilometer frei bis“ = Start-Kilometerstand + Freikontingent.
 * Buchungstage = Nächte der Buchung (mindestens 1, falls Start=Ende).
 */
export function computeKmFreeUntil(
  odometer: number,
  bookingDays: number,
): number {
  const days = Math.max(1, Math.round(bookingDays));
  return Math.round(odometer) + FREE_KM_PER_BOOKING_DAY * days;
}

export function parseOdometerInput(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}
