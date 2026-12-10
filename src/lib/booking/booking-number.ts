import { berlinTodayIsoDate } from "@/lib/utils/format";

/** Kalenderjahr Europe/Berlin für Buchungsnummern. */
export function bookingYearNow(now = new Date()): number {
  return Number(berlinTodayIsoDate(now).slice(0, 4));
}

/** Format JJJJ-0001 (vierstellige laufende Nummer). */
export function formatSequentialBookingNumber(
  year: number,
  seq: number,
): string {
  return `${year}-${String(Math.max(1, seq)).padStart(4, "0")}`;
}

/**
 * Liest die laufende Nummer aus JJJJ-NNNN oder Legacy CW-JJJJ-NNN.
 * Andere Formate werden ignoriert.
 */
export function extractYearSequence(
  bookingNumber: string,
  year: number,
): number | null {
  const raw = bookingNumber.trim();
  const match =
    raw.match(new RegExp(`^${year}-(\\d+)$`, "i")) ??
    raw.match(new RegExp(`^CW-${year}-(\\d+)$`, "i"));
  if (!match) return null;
  const n = Number.parseInt(match[1]!, 10);
  return Number.isFinite(n) ? n : null;
}

/** Nächste freie Nummer im Jahr, fortlaufend ab Max+1. */
export function nextSequentialBookingNumber(
  existing: Array<string | null | undefined>,
  year = bookingYearNow(),
): string {
  let max = 0;
  for (const raw of existing) {
    if (!raw) continue;
    const n = extractYearSequence(String(raw), year);
    if (n != null && n > max) max = n;
  }
  return formatSequentialBookingNumber(year, max + 1);
}
