"use server";

import { requireRenterSession } from "@/lib/auth/require-renter";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CALLBACK_PREFERRED_TIMES,
  type CallbackPreferredTime,
  type InquiryType,
} from "@/types/database";
import { revalidatePath } from "next/cache";

export type InquiryActionState = {
  error?: string;
  success?: string;
};

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

function parseOptionalContact(formData: FormData) {
  const customerPhone = String(formData.get("customer_phone") ?? "").trim() || null;
  const customerEmail = String(formData.get("customer_email") ?? "").trim() || null;
  const message = String(formData.get("message") ?? "").trim() || null;
  return { customerPhone, customerEmail, message };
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

function parseCallbackPreferredTime(
  value: FormDataEntryValue | null,
): CallbackPreferredTime | null {
  const raw = String(value ?? "").trim();
  return (CALLBACK_PREFERRED_TIMES as readonly string[]).includes(raw)
    ? (raw as CallbackPreferredTime)
    : null;
}

async function loadBookingForSession(bookingId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("id, vehicle_id, end_date")
    .eq("id", bookingId)
    .maybeSingle();

  if (error) {
    console.error("loadBookingForSession", error.message);
    return null;
  }
  return data as { id: string; vehicle_id: string; end_date: string } | null;
}

async function hasExistingInquiry(
  bookingId: string,
  inquiryType: InquiryType,
): Promise<boolean> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("inquiries")
    .select("id")
    .eq("booking_id", bookingId)
    .eq("inquiry_type", inquiryType)
    .limit(1)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    console.error("hasExistingInquiry", error.message);
    return true;
  }
  return Boolean(data);
}

async function insertInquiry(payload: {
  booking_id: string;
  vehicle_id: string;
  inquiry_type: InquiryType;
  desired_end_date: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  message: string | null;
  calculated_cashback?: number | null;
  callback_preferred_time?: string | null;
}): Promise<string | null> {
  const supabase = createAdminClient();
  const { error } = await supabase.from("inquiries").insert(payload);
  if (error) {
    console.error("insertInquiry", error.message);
    return error.message;
  }
  return null;
}

export async function submitPurchaseInquiryAction(
  _prev: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  let session;
  try {
    session = await requireRenterSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  if (!isSupabaseConfigured()) {
    return { error: "Datenbank ist nicht konfiguriert. Bitte später erneut versuchen." };
  }

  const booking = await loadBookingForSession(session.bookingId);
  if (!booking) {
    return { error: "Buchung nicht gefunden. Bitte erneut anmelden." };
  }

  if (await hasExistingInquiry(booking.id, "purchase")) {
    return { error: "Für diese Vermietung liegt bereits eine Kaufanfrage vor." };
  }

  const customerPhone = String(formData.get("customer_phone") ?? "").trim() || null;
  const customerEmail = String(formData.get("customer_email") ?? "").trim() || null;
  const message = String(formData.get("message") ?? "").trim() || null;
  const callbackPreferredTime = parseCallbackPreferredTime(
    formData.get("callback_preferred_time"),
  );
  const calculatedCashback = parseOptionalNumber(
    formData.get("calculated_cashback"),
  );

  if (!customerPhone) {
    return { error: "Bitte eine Telefonnummer angeben, damit wir dich zurückrufen können." };
  }
  if (!callbackPreferredTime) {
    return { error: "Bitte ein gewünschtes Rückruf-Zeitfenster wählen." };
  }

  const insertError = await insertInquiry({
    booking_id: booking.id,
    vehicle_id: booking.vehicle_id,
    inquiry_type: "purchase",
    desired_end_date: null,
    customer_phone: customerPhone,
    customer_email: customerEmail,
    message,
    calculated_cashback: calculatedCashback,
    callback_preferred_time: callbackPreferredTime,
  });

  if (insertError) {
    return { error: "Anfrage konnte nicht gesendet werden. Bitte erneut versuchen." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  return {
    success:
      "Danke! Dein Rückrufwunsch ist beim CarWo-Verkaufsteam eingegangen. Wir melden uns.",
  };
}

export async function submitExtensionInquiryAction(
  _prev: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  let session;
  try {
    session = await requireRenterSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  if (!isSupabaseConfigured()) {
    return { error: "Datenbank ist nicht konfiguriert. Bitte später erneut versuchen." };
  }

  const booking = await loadBookingForSession(session.bookingId);
  if (!booking) {
    return { error: "Buchung nicht gefunden. Bitte erneut anmelden." };
  }

  if (await hasExistingInquiry(booking.id, "extension")) {
    return { error: "Für diese Vermietung liegt bereits eine Verlängerungsanfrage vor." };
  }

  const desiredEndDate = parseIsoDate(formData.get("desired_end_date"));
  if (!desiredEndDate) {
    return { error: "Bitte ein gültiges Wunsch-Enddatum wählen." };
  }
  if (desiredEndDate <= booking.end_date) {
    return {
      error: "Das Wunsch-Enddatum muss nach dem aktuellen Mietende liegen.",
    };
  }

  const { customerPhone, customerEmail, message } = parseOptionalContact(formData);
  if (!customerPhone && !customerEmail) {
    return { error: "Bitte Telefonnummer oder E-Mail angeben, damit wir dich erreichen." };
  }

  const insertError = await insertInquiry({
    booking_id: booking.id,
    vehicle_id: booking.vehicle_id,
    inquiry_type: "extension",
    desired_end_date: desiredEndDate,
    customer_phone: customerPhone,
    customer_email: customerEmail,
    message,
  });

  if (insertError) {
    return { error: "Anfrage konnte nicht gesendet werden. Bitte erneut versuchen." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  return { success: "Danke! Deine Verlängerungsanfrage ist bei CarWo eingegangen." };
}
