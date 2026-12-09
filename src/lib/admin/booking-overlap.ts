import { normalizeTimeHHMM } from "@/lib/admin/rental-times";
import { createAdminClient } from "@/lib/supabase/admin";

export type OverlappingBooking = {
  id: string;
  booking_number: string;
  customer_name: string;
  start_date: string;
  end_date: string;
  start_time: string | null;
  end_time: string | null;
};

/** Fallback wenn keine Zeit gesetzt: Abholung 15:00, Rückgabe 11:00 (CarWo). */
const FALLBACK_START_TIME = "15:00";
const FALLBACK_END_TIME = "11:00";

/**
 * Datumsüberlappung inkl. Randtage (für SQL-Vorfilter).
 * Feinfilter läuft über Uhrzeiten.
 */
export function datesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart <= bEnd && aEnd >= bStart;
}

function timeOrFallback(
  value: string | null | undefined,
  fallback: string,
): string {
  return normalizeTimeHHMM(value, fallback) || fallback;
}

/** Sortierbarer Zeitpunkt YYYY-MM-DDTHH:MM */
export function bookingInstant(
  date: string,
  time: string | null | undefined,
  fallbackTime: string,
): string {
  return `${date}T${timeOrFallback(time, fallbackTime)}`;
}

/**
 * Intervalle [start, end] überlappen, wenn startA < endB und startB < endA.
 * Gleicher Zeitpunkt (Rückgabe 11:00, Abholung 11:00) = Konflikt.
 * Same-Day-Wechsel mit Rückgabe vor Abholung (11:00 → 15:00) = kein Konflikt.
 */
export function bookingRangesOverlap(params: {
  aStartDate: string;
  aEndDate: string;
  aStartTime?: string | null;
  aEndTime?: string | null;
  bStartDate: string;
  bEndDate: string;
  bStartTime?: string | null;
  bEndTime?: string | null;
}): boolean {
  const aStart = bookingInstant(
    params.aStartDate,
    params.aStartTime,
    FALLBACK_START_TIME,
  );
  const aEnd = bookingInstant(
    params.aEndDate,
    params.aEndTime,
    FALLBACK_END_TIME,
  );
  const bStart = bookingInstant(
    params.bStartDate,
    params.bStartTime,
    FALLBACK_START_TIME,
  );
  const bEnd = bookingInstant(
    params.bEndDate,
    params.bEndTime,
    FALLBACK_END_TIME,
  );

  return aStart < bEnd && bStart < aEnd;
}

/**
 * Findet bestehende Buchungen desselben Fahrzeugs mit überlappendem Zeitraum.
 * Berücksichtigt Uhrzeiten; stornierte Buchungen werden ignoriert.
 */
export async function findOverlappingBookings(params: {
  vehicleId: string;
  startDate: string;
  endDate: string;
  startTime?: string | null;
  endTime?: string | null;
  excludeId?: string;
}): Promise<{ overlaps: OverlappingBooking[]; error?: string }> {
  const supabase = createAdminClient();
  let query = supabase
    .from("bookings")
    .select(
      "id, booking_number, customer_name, start_date, end_date, start_time, end_time",
    )
    .eq("vehicle_id", params.vehicleId)
    .neq("booking_status", "storniert")
    .lte("start_date", params.endDate)
    .gte("end_date", params.startDate)
    .order("start_date", { ascending: true });

  if (params.excludeId) {
    query = query.neq("id", params.excludeId);
  }

  const { data, error } = await query;
  if (error) {
    return {
      overlaps: [],
      error: `Überlappungsprüfung fehlgeschlagen: ${error.message}`,
    };
  }

  const overlaps = ((data ?? []) as OverlappingBooking[]).filter((row) =>
    bookingRangesOverlap({
      aStartDate: params.startDate,
      aEndDate: params.endDate,
      aStartTime: params.startTime,
      aEndTime: params.endTime,
      bStartDate: row.start_date,
      bEndDate: row.end_date,
      bStartTime: row.start_time,
      bEndTime: row.end_time,
    }),
  );

  return { overlaps };
}
