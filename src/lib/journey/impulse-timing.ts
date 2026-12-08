import { addDaysIso, halfwayDate } from "@/lib/journey/berlin-time";

export const IMPULSE_TIMING_TYPES = [
  "departure_day",
  "days_after_start",
  "halfway",
  "days_before_return",
  "day_before_return",
] as const;

export type ImpulseTimingType = (typeof IMPULSE_TIMING_TYPES)[number];

export const IMPULSE_TIMING_LABELS: Record<ImpulseTimingType, string> = {
  departure_day: "Tag der Abfahrt",
  days_after_start: "X Tage nach Start",
  halfway: "Halbzeit der Reise",
  days_before_return: "Y Tage vor Rückgabe",
  day_before_return: "Vortag der Rückgabe",
};

export function isImpulseTimingType(value: string): value is ImpulseTimingType {
  return (IMPULSE_TIMING_TYPES as readonly string[]).includes(value);
}

export function timingNeedsOffset(timingType: ImpulseTimingType | string): boolean {
  return (
    timingType === "days_after_start" || timingType === "days_before_return"
  );
}

/** Zieldatum (YYYY-MM-DD) für einen Impuls relativ zur Buchung; null = kein Treffer. */
export function resolveImpulseDate(
  timingType: ImpulseTimingType | string,
  offsetDays: number,
  booking: { start_date: string; end_date: string },
): string | null {
  const offset = Number.isFinite(offsetDays)
    ? Math.max(0, Math.floor(offsetDays))
    : 0;

  switch (timingType) {
    case "departure_day":
      return booking.start_date;
    case "days_after_start":
      return addDaysIso(booking.start_date, offset);
    case "halfway":
      return halfwayDate(booking.start_date, booking.end_date);
    case "days_before_return":
      return addDaysIso(booking.end_date, -offset);
    case "day_before_return":
      return addDaysIso(booking.end_date, -1);
    default:
      return null;
  }
}

/** Stabile, unique-fähige trigger_key aus Label + Suffix. */
export function buildImpulseTriggerKey(label: string): string {
  const base =
    label
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 40) || "impuls";
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${base}_${suffix}`;
}
