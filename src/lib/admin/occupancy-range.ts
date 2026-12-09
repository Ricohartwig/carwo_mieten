/** Datumsbereich und Navigation für Belegungsplan (Monat / Woche / Tag). */

export const OCCUPANCY_VIEWS = ["month", "week", "day"] as const;
export type OccupancyView = (typeof OCCUPANCY_VIEWS)[number];

export function isOccupancyView(value: string): value is OccupancyView {
  return (OCCUPANCY_VIEWS as readonly string[]).includes(value);
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y!, m! - 1, d!);
}

export function addDaysIso(iso: string, days: number): string {
  const date = parseIso(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** Montag der ISO-Woche (Europe/Berlin-Kalendertag als Input). */
export function startOfIsoWeek(iso: string): string {
  const date = parseIso(iso);
  const day = date.getDay(); // 0 = So
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  return toIsoDate(date);
}

export function occupancyRange(
  view: OccupancyView,
  anchorIso: string,
): { start: string; end: string } {
  if (view === "day") {
    return { start: anchorIso, end: anchorIso };
  }
  if (view === "week") {
    const start = startOfIsoWeek(anchorIso);
    return { start, end: addDaysIso(start, 6) };
  }
  const [y, m] = anchorIso.split("-").map(Number);
  const start = `${y}-${String(m).padStart(2, "0")}-01`;
  const lastDay = new Date(y!, m!, 0).getDate();
  const end = `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { start, end };
}

export function shiftOccupancyAnchor(
  view: OccupancyView,
  anchorIso: string,
  delta: number,
): string {
  if (view === "day") return addDaysIso(anchorIso, delta);
  if (view === "week") return addDaysIso(anchorIso, delta * 7);
  const date = parseIso(anchorIso);
  date.setDate(1);
  date.setMonth(date.getMonth() + delta);
  return toIsoDate(date);
}

export function occupancyHref(params: {
  view: OccupancyView;
  date: string;
}): string {
  const q = new URLSearchParams({
    view: params.view,
    date: params.date,
  });
  return `/admin/belegungsplan?${q.toString()}`;
}

export function cellWidthForView(view: OccupancyView): number {
  if (view === "day") return 220;
  if (view === "week") return 72;
  return 36;
}

const MONTH_LABELS = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

const WEEKDAY_LONG = [
  "Sonntag",
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
];

function isoWeekNumber(iso: string): number {
  const date = parseIso(iso);
  const thursday = new Date(date);
  thursday.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(thursday.getFullYear(), 0, 4);
  return (
    1 +
    Math.round(
      ((thursday.getTime() - week1.getTime()) / 86_400_000 -
        3 +
        ((week1.getDay() + 6) % 7)) /
        7,
    )
  );
}

export function occupancyPeriodLabel(
  view: OccupancyView,
  rangeStart: string,
  rangeEnd: string,
): string {
  if (view === "day") {
    const d = parseIso(rangeStart);
    return `${WEEKDAY_LONG[d.getDay()]} , ${d.getDate()}. ${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`.replace(
      " ,",
      ",",
    );
  }
  if (view === "week") {
    const a = parseIso(rangeStart);
    const b = parseIso(rangeEnd);
    const kw = isoWeekNumber(rangeStart);
    const sameMonth = a.getMonth() === b.getMonth();
    const left = `${a.getDate()}.`;
    const right = sameMonth
      ? `${b.getDate()}. ${MONTH_LABELS[b.getMonth()]} ${b.getFullYear()}`
      : `${b.getDate()}. ${MONTH_LABELS[b.getMonth()]} ${b.getFullYear()}`;
    const leftFull = sameMonth
      ? left
      : `${a.getDate()}. ${MONTH_LABELS[a.getMonth()]}`;
    return `KW ${kw} · ${leftFull}–${right}`;
  }
  const d = parseIso(rangeStart);
  return `${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`;
}
