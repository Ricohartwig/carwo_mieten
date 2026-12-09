"use server";

import {
  findOverlappingBookings,
  type OverlappingBooking,
} from "@/lib/admin/booking-overlap";
import {
  evaluateRentalRules,
  rentalRulesFromMap,
} from "@/lib/admin/rental-rules";
import { rentalTimeSettingsFromMap } from "@/lib/admin/rental-times";
import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateAccessCode } from "@/lib/utils/code-generator";
import { revalidatePath } from "next/cache";

export type OccupancyCreateState = {
  error?: string;
  success?: string;
  bookingId?: string;
  overlapWarning?: boolean;
  overlaps?: OverlappingBooking[];
};

function parseIsoDate(value: FormDataEntryValue | null): string | null {
  const raw = String(value ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  return raw;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function createOccupancyBookingAction(
  _prev: OccupancyCreateState,
  formData: FormData,
): Promise<OccupancyCreateState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const customerName = String(formData.get("customer_name") ?? "").trim();
  const customerEmail = String(formData.get("customer_email") ?? "").trim();
  const bookingNumber = String(formData.get("booking_number") ?? "")
    .trim()
    .toUpperCase();
  const vehicleId = String(formData.get("vehicle_id") ?? "").trim();
  const startDate = parseIsoDate(formData.get("start_date"));
  const endDate = parseIsoDate(formData.get("end_date"));
  const confirmOverlap = formData.get("confirm_overlap") === "true";

  if (!customerName) return { error: "Mietername ist Pflicht." };
  if (!customerEmail || !EMAIL_PATTERN.test(customerEmail)) {
    return { error: "Gültige E-Mail ist Pflicht." };
  }
  if (!bookingNumber) return { error: "Buchungsnummer ist Pflicht." };
  if (!vehicleId) return { error: "Fahrzeug fehlt." };
  if (!startDate || !endDate) {
    return { error: "Start- und Enddatum müssen gültig sein." };
  }
  if (endDate < startDate) {
    return { error: "Enddatum darf nicht vor dem Startdatum liegen." };
  }

  try {
    const supabase = createAdminClient();
    const { data: settingsRows } = await supabase
      .from("rental_settings")
      .select("key, value");
    const settingsMap = Object.fromEntries(
      (settingsRows ?? []).map((row) => [String(row.key), String(row.value)]),
    );
    const timeSettings = rentalTimeSettingsFromMap(settingsMap);
    const rentalRules = rentalRulesFromMap(settingsMap);
    const ruleEval = evaluateRentalRules({
      startDate,
      endDate,
      rules: rentalRules,
    });
    const bookingStatus = ruleEval.requiresInquiry ? "anfrage" : "confirmed";

    if (!confirmOverlap) {
      const result = await findOverlappingBookings({
        vehicleId,
        startDate,
        endDate,
        startTime: timeSettings.defaultPickupTime,
        endTime: timeSettings.defaultReturnTime,
      });
      if (result.error) return { error: result.error };
      if (result.overlaps.length > 0) {
        return {
          overlapWarning: true,
          overlaps: result.overlaps,
        };
      }
    }

    const { data, error } = await supabase
      .from("bookings")
      .insert({
        customer_name: customerName,
        customer_email: customerEmail,
        booking_number: bookingNumber,
        vehicle_id: vehicleId,
        start_date: startDate,
        end_date: endDate,
        start_time: timeSettings.defaultPickupTime,
        end_time: timeSettings.defaultReturnTime,
        access_code: generateAccessCode(),
        source: "admin",
        booking_status: bookingStatus,
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { error: "Buchungsnummer bereits vergeben." };
      }
      return { error: `Speichern fehlgeschlagen: ${error.message}` };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/belegungsplan");
    revalidatePath("/admin/bookings");
    return {
      success: ruleEval.requiresInquiry
        ? `Als Anfrage angelegt. Dem Kunden ${rentalRules.shortRentalContactEmail} mitteilen.`
        : "Buchung angelegt.",
      bookingId: data.id,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
