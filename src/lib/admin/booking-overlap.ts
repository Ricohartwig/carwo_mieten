import { createAdminClient } from "@/lib/supabase/admin";

export type OverlappingBooking = {
  id: string;
  booking_number: string;
  customer_name: string;
  start_date: string;
  end_date: string;
};

/**
 * Inklusive Datumsüberlappung: [aStart, aEnd] und [bStart, bEnd]
 * überlappen, wenn aStart <= bEnd und aEnd >= bStart.
 * (Abfahrt und Rückgabe am gleichen Tag gelten als Konflikt.)
 */
export function datesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart <= bEnd && aEnd >= bStart;
}

/**
 * Findet bestehende Buchungen desselben Fahrzeugs mit überlappendem Zeitraum.
 * Beim Bearbeiten wird die aktuelle Buchung per excludeId ausgenommen.
 */
export async function findOverlappingBookings(params: {
  vehicleId: string;
  startDate: string;
  endDate: string;
  excludeId?: string;
}): Promise<{ overlaps: OverlappingBooking[]; error?: string }> {
  const supabase = createAdminClient();
  let query = supabase
    .from("bookings")
    .select("id, booking_number, customer_name, start_date, end_date")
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
    datesOverlap(
      params.startDate,
      params.endDate,
      row.start_date,
      row.end_date,
    ),
  );

  return { overlaps };
}
