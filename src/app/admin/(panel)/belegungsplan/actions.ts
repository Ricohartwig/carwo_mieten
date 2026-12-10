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
  const customerEmail = String(formData.get("customer_email") ?? "")
    .trim()
    .toLowerCase();
  const customerIdRaw = String(formData.get("customer_id") ?? "").trim();
  const createCustomer = formData.get("create_customer") === "true";
  const customerPhone = String(formData.get("customer_phone") ?? "").trim() || null;
  const street = String(formData.get("street") ?? "").trim() || null;
  const houseNumber = String(formData.get("house_number") ?? "").trim() || null;
  const postalCode = String(formData.get("postal_code") ?? "").trim() || null;
  const city = String(formData.get("city") ?? "").trim() || null;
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

    let customerId = customerIdRaw || null;
    if (createCustomer || !customerId) {
      if (createCustomer) {
        const { data: createdCustomer, error: customerError } = await supabase
          .from("customers")
          .insert({
            name: customerName,
            email: customerEmail,
            phone: customerPhone,
            street,
            house_number: houseNumber,
            postal_code: postalCode,
            city,
            country: "DE",
            notes: "Angelegt aus Belegungsplan-Schnellbuchung",
            updated_at: new Date().toISOString(),
          })
          .select("id")
          .single();
        if (customerError) {
          return {
            error: `Mieter konnte nicht angelegt werden: ${customerError.message}`,
          };
        }
        customerId = createdCustomer.id;
      } else if (!customerId) {
        // Bestehenden Mieter per E-Mail zuordnen, sonst anlegen
        const { data: existing } = await supabase
          .from("customers")
          .select("id")
          .eq("email", customerEmail)
          .maybeSingle();
        if (existing?.id) {
          customerId = existing.id;
        } else {
          const { data: createdCustomer, error: customerError } = await supabase
            .from("customers")
            .insert({
              name: customerName,
              email: customerEmail,
              updated_at: new Date().toISOString(),
            })
            .select("id")
            .single();
          if (customerError) {
            return {
              error: `Mieter konnte nicht angelegt werden: ${customerError.message}`,
            };
          }
          customerId = createdCustomer.id;
        }
      }
    }

    const { data, error } = await supabase
      .from("bookings")
      .insert({
        customer_id: customerId,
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

export type OccupancyUpdateState = {
  error?: string;
  success?: string;
  bookingId?: string;
  overlapWarning?: boolean;
  overlaps?: OverlappingBooking[];
  inquiryNote?: string;
};

export async function updateOccupancyBookingDatesAction(
  _prev: OccupancyUpdateState,
  formData: FormData,
): Promise<OccupancyUpdateState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const bookingId = String(formData.get("booking_id") ?? "").trim();
  const vehicleId = String(formData.get("vehicle_id") ?? "").trim();
  const startDate = parseIsoDate(formData.get("start_date"));
  const endDate = parseIsoDate(formData.get("end_date"));
  const confirmOverlap = formData.get("confirm_overlap") === "true";

  if (!bookingId) return { error: "Buchung fehlt." };
  if (!vehicleId) return { error: "Fahrzeug fehlt." };
  if (!startDate || !endDate) {
    return { error: "Start- und Enddatum müssen gültig sein." };
  }
  if (endDate < startDate) {
    return { error: "Enddatum darf nicht vor dem Startdatum liegen." };
  }

  try {
    const supabase = createAdminClient();
    const { data: existing, error: loadError } = await supabase
      .from("bookings")
      .select(
        "id, vehicle_id, start_date, end_date, start_time, end_time, booking_status",
      )
      .eq("id", bookingId)
      .maybeSingle();

    if (loadError) {
      return { error: `Buchung laden fehlgeschlagen: ${loadError.message}` };
    }
    if (!existing) return { error: "Buchung nicht gefunden." };
    if (existing.booking_status === "storniert") {
      return { error: "Stornierte Buchungen können nicht verschoben werden." };
    }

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

    const startTime =
      (existing.start_time as string | null) ?? timeSettings.defaultPickupTime;
    const endTime =
      (existing.end_time as string | null) ?? timeSettings.defaultReturnTime;

    if (!confirmOverlap) {
      const result = await findOverlappingBookings({
        vehicleId,
        startDate,
        endDate,
        startTime,
        endTime,
        excludeId: bookingId,
      });
      if (result.error) return { error: result.error };
      if (result.overlaps.length > 0) {
        return {
          overlapWarning: true,
          overlaps: result.overlaps,
        };
      }
    }

    const nextStatus =
      ruleEval.requiresInquiry && existing.booking_status !== "storniert"
        ? "anfrage"
        : existing.booking_status;

    const { error } = await supabase
      .from("bookings")
      .update({
        vehicle_id: vehicleId,
        start_date: startDate,
        end_date: endDate,
        booking_status: nextStatus,
      })
      .eq("id", bookingId);

    if (error) {
      return { error: `Speichern fehlgeschlagen: ${error.message}` };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/belegungsplan");
    revalidatePath("/admin/bookings");
    revalidatePath(`/admin/bookings/${bookingId}`);

    const inquiryNote =
      nextStatus === "anfrage" && existing.booking_status !== "anfrage"
        ? `Status auf Anfrage gesetzt. Dem Kunden ${rentalRules.shortRentalContactEmail} mitteilen.`
        : undefined;

    return {
      success: "Buchung aktualisiert.",
      bookingId,
      inquiryNote,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
