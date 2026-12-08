/** Aktuelles Datum (YYYY-MM-DD) und Stunde (0–23) in Europe/Berlin. */
export function getBerlinDateAndHour(now = new Date()): {
  date: string;
  hour: number;
} {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const lookup = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const year = lookup("year");
  const month = lookup("month");
  const day = lookup("day");
  const hourRaw = lookup("hour");

  return {
    date: `${year}-${month}-${day}`,
    hour: Number.parseInt(hourRaw, 10) || 0,
  };
}

/** Addiert Tage zu einem YYYY-MM-DD-Datum (UTC-Kalendertag, ohne TZ-Shift). */
export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1, d!));
  date.setUTCDate(date.getUTCDate() + days);
  const yy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/** Anzahl Kalendertage inkl. Start und Ende (z. B. 10.–17. = 8 Tage). */
export function inclusiveDurationDays(startDate: string, endDate: string): number {
  const [ys, ms, ds] = startDate.split("-").map(Number);
  const [ye, me, de] = endDate.split("-").map(Number);
  const start = Date.UTC(ys!, ms! - 1, ds!);
  const end = Date.UTC(ye!, me! - 1, de!);
  return Math.floor((end - start) / 86_400_000) + 1;
}

/**
 * Halbzeit-Datum: Math.floor((end - start) / 2) Tage nach start_date.
 * end/start hier als Differenz der ISO-Daten in ganzen Tagen (ohne +1).
 */
export function halfwayDate(startDate: string, endDate: string): string | null {
  const [ys, ms, ds] = startDate.split("-").map(Number);
  const [ye, me, de] = endDate.split("-").map(Number);
  const start = Date.UTC(ys!, ms! - 1, ds!);
  const end = Date.UTC(ye!, me! - 1, de!);
  const dayDiff = Math.floor((end - start) / 86_400_000);
  // Spec: nur bei Buchungen ab 3 Tagen Dauer
  if (dayDiff < 2) return null; // start→end span < 2 ⇒ Dauer < 3 inkl.
  const offset = Math.floor(dayDiff / 2);
  return addDaysIso(startDate, offset);
}
