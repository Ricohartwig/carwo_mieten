"use server";

import {
  findOverlappingBookings,
  type OverlappingBooking,
} from "@/lib/admin/booking-overlap";
import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateAccessCode } from "@/lib/utils/code-generator";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type BookingActionState = {
  error?: string;
  success?: string;
  bookingId?: string;
  accessCode?: string;
  regenerated?: boolean;
  /** Soft-Warnung: Speichern erst nach Bestätigung möglich */
  overlapWarning?: boolean;
  overlaps?: OverlappingBooking[];
};

function wantsOverlapOverride(formData: FormData): boolean {
  return formData.get("confirm_overlap") === "true";
}

async function checkVehicleOverlap(params: {
  vehicleId: string;
  startDate: string;
  endDate: string;
  excludeId?: string;
  formData: FormData;
}): Promise<BookingActionState | null> {
  if (wantsOverlapOverride(params.formData)) return null;

  const result = await findOverlappingBookings({
    vehicleId: params.vehicleId,
    startDate: params.startDate,
    endDate: params.endDate,
    excludeId: params.excludeId,
  });

  if (result.error) return { error: result.error };
  if (result.overlaps.length === 0) return null;

  return {
    overlapWarning: true,
    overlaps: result.overlaps,
  };
}

function parseIsoDate(value: FormDataEntryValue | null): string | null {
  const raw = String(value ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  return raw;
}

function parseOptionalNumber(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim().replace(",", ".");
  if (!raw) return null;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : null;
}

async function assertUniqueBookingNumber(
  bookingNumber: string,
  excludeId?: string,
): Promise<string | null> {
  const supabase = createAdminClient();
  let query = supabase
    .from("bookings")
    .select("id")
    .eq("booking_number", bookingNumber)
    .limit(1);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query.maybeSingle();
  if (error && error.code !== "PGRST116") {
    return `Prüfung der Buchungsnummer fehlgeschlagen: ${error.message}`;
  }
  if (data) {
    return "Diese Buchungsnummer ist bereits vergeben. Bitte eine andere wählen.";
  }
  return null;
}

function parseOptionalEmail(value: FormDataEntryValue | null): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  return raw;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildPayload(
  formData: FormData,
  options: { requireEmail: boolean } = { requireEmail: true },
) {
  const customerName = String(formData.get("customer_name") ?? "").trim();
  const customerEmail = parseOptionalEmail(formData.get("customer_email"));
  const bookingNumber = String(formData.get("booking_number") ?? "")
    .trim()
    .toUpperCase();
  const vehicleId = String(formData.get("vehicle_id") ?? "").trim();
  const startDate = parseIsoDate(formData.get("start_date"));
  const endDate = parseIsoDate(formData.get("end_date"));
  const adminNotes = String(formData.get("admin_notes") ?? "").trim() || null;
  const rentalPriceRaw = String(formData.get("rental_price") ?? "").trim();
  const rentalPrice = parseOptionalNumber(formData.get("rental_price"));

  if (!customerName) {
    return { error: "Mietername ist Pflicht." } as const;
  }
  if (options.requireEmail && !customerEmail) {
    return {
      error:
        "E-Mail-Adresse des Mieters ist Pflicht (für Reise-Impulse und Mails).",
    } as const;
  }
  if (customerEmail && !EMAIL_PATTERN.test(customerEmail)) {
    return { error: "E-Mail-Adresse des Mieters ist ungültig." } as const;
  }
  if (!bookingNumber) {
    return { error: "Buchungsnummer ist Pflicht." } as const;
  }
  if (!vehicleId) {
    return { error: "Bitte ein Fahrzeug wählen." } as const;
  }
  if (!startDate || !endDate) {
    return { error: "Start- und Enddatum müssen gültig sein (JJJJ-MM-TT)." } as const;
  }
  if (endDate < startDate) {
    return { error: "Das Enddatum darf nicht vor dem Startdatum liegen." } as const;
  }
  if (rentalPriceRaw && rentalPrice == null) {
    return { error: "Mietpreis muss eine gültige Zahl sein." } as const;
  }
  if (rentalPrice != null && rentalPrice < 0) {
    return { error: "Mietpreis darf nicht negativ sein." } as const;
  }

  return {
    payload: {
      customer_name: customerName,
      customer_email: customerEmail,
      booking_number: bookingNumber,
      vehicle_id: vehicleId,
      start_date: startDate,
      end_date: endDate,
      admin_notes: adminNotes,
      rental_price: rentalPrice,
    },
  } as const;
}

export async function createBookingAction(
  _prev: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const built = buildPayload(formData, { requireEmail: true });
  if ("error" in built) return { error: built.error };

  const uniqueError = await assertUniqueBookingNumber(built.payload.booking_number);
  if (uniqueError) return { error: uniqueError };

  const overlapBlock = await checkVehicleOverlap({
    vehicleId: built.payload.vehicle_id,
    startDate: built.payload.start_date,
    endDate: built.payload.end_date,
    formData,
  });
  if (overlapBlock) return overlapBlock;

  const accessCode = generateAccessCode();

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        ...built.payload,
        access_code: accessCode,
      })
      .select("id, access_code")
      .single();

    if (error) {
      if (error.code === "23505") {
        return {
          error:
            "Diese Buchungsnummer ist bereits vergeben. Bitte eine andere wählen.",
        };
      }
      return { error: `Speichern fehlgeschlagen: ${error.message}` };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    redirect(`/admin/bookings/${data.id}?created=1`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function updateBookingAction(
  id: string,
  _prev: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  // Bestehende null-E-Mails dürfen weiter ohne Adresse gespeichert werden.
  let requireEmail = true;
  try {
    const supabase = createAdminClient();
    const { data: existing } = await supabase
      .from("bookings")
      .select("customer_email")
      .eq("id", id)
      .maybeSingle();
    const existingEmail =
      typeof existing?.customer_email === "string"
        ? existing.customer_email.trim()
        : "";
    requireEmail = Boolean(existingEmail);
  } catch {
    requireEmail = true;
  }

  const built = buildPayload(formData, { requireEmail });
  if ("error" in built) return { error: built.error };

  const uniqueError = await assertUniqueBookingNumber(
    built.payload.booking_number,
    id,
  );
  if (uniqueError) return { error: uniqueError };

  const overlapBlock = await checkVehicleOverlap({
    vehicleId: built.payload.vehicle_id,
    startDate: built.payload.start_date,
    endDate: built.payload.end_date,
    excludeId: id,
    formData,
  });
  if (overlapBlock) return overlapBlock;

  const regenerate = formData.get("regenerate_code") === "true";
  const updatePayload: Record<string, unknown> = { ...built.payload };
  let newCode: string | undefined;

  if (regenerate) {
    newCode = generateAccessCode();
    updatePayload.access_code = newCode;
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("bookings")
      .update(updatePayload)
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return {
          error:
            "Diese Buchungsnummer ist bereits vergeben. Bitte eine andere wählen.",
        };
      }
      return { error: `Aktualisieren fehlgeschlagen: ${error.message}` };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    revalidatePath(`/admin/bookings/${id}`);
    revalidatePath(`/admin/print/${id}`);

    return {
      success: regenerate
        ? "Vermietung gespeichert. Neuer Freischaltcode wurde erzeugt."
        : "Vermietung erfolgreich gespeichert.",
      bookingId: id,
      accessCode: newCode,
      regenerated: regenerate,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function deleteBookingAction(
  id: string,
): Promise<BookingActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    if (error) return { error: `Löschen fehlgeschlagen: ${error.message}` };

    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    redirect("/admin");
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}
