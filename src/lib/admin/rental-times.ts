/** HH:MM aus Settings/DB (auch HH:MM:SS) normalisieren. */
export function normalizeTimeHHMM(
  value: string | null | undefined,
  fallback = "",
): string {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  const match = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return fallback;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return fallback;
  }
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function isValidTimeHHMM(value: string): boolean {
  return /^\d{2}:\d{2}$/.test(value) && normalizeTimeHHMM(value) === value;
}

export type RentalTimeSettings = {
  defaultPickupTime: string;
  defaultReturnTime: string;
  pickupWindowStart: string;
  pickupWindowEnd: string;
  returnWindowStart: string;
  returnWindowEnd: string;
};

export function rentalTimeSettingsFromMap(
  settings: Record<string, string>,
): RentalTimeSettings {
  return {
    defaultPickupTime: normalizeTimeHHMM(
      settings.default_pickup_time,
      "15:00",
    ),
    defaultReturnTime: normalizeTimeHHMM(
      settings.default_return_time,
      "11:00",
    ),
    pickupWindowStart: normalizeTimeHHMM(
      settings.pickup_window_start,
      "15:00",
    ),
    pickupWindowEnd: normalizeTimeHHMM(settings.pickup_window_end, "18:00"),
    returnWindowStart: normalizeTimeHHMM(
      settings.return_window_start,
      "10:00",
    ),
    returnWindowEnd: normalizeTimeHHMM(settings.return_window_end, "11:00"),
  };
}

export function formatTimeWindow(start: string, end: string): string {
  return `${start}–${end} Uhr`;
}
