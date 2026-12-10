"use server";

import { findOverlappingBookings } from "@/lib/admin/booking-overlap";
import { requireRenterSession } from "@/lib/auth/require-renter";
import { listPublicCategoryRates, resolvePublicBasePrice } from "@/lib/booking/data";
import { canRenterReportTripDamage } from "@/lib/renter/vehicle-reveal";
import {
  mergeExtensionMessage,
  type ExtensionQuoteResult,
} from "@/lib/renter/extension-quote";
import { createAdminClient } from "@/lib/supabase/admin";
import { countNights } from "@/lib/utils/format";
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
    .select("id, vehicle_id, start_date, end_date, end_time, returned_at")
    .eq("id", bookingId)
    .maybeSingle();

  if (error) {
    console.error("loadBookingForSession", error.message);
    return null;
  }
  return data as {
    id: string;
    vehicle_id: string;
    start_date: string;
    end_date: string;
    end_time: string | null;
    returned_at: string | null;
  } | null;
}

async function buildExtensionQuote(params: {
  booking: {
    id: string;
    vehicle_id: string;
    end_date: string;
    end_time: string | null;
  };
  desiredEndDate: string;
}): Promise<{ quote?: ExtensionQuoteResult; error?: string }> {
  const nights = countNights(params.booking.end_date, params.desiredEndDate);
  if (nights <= 0) {
    return { error: "Das Wunsch-Enddatum muss nach dem aktuellen Mietende liegen." };
  }

  const supabase = createAdminClient();
  const { data: vehicle, error: vehicleError } = await supabase
    .from("vehicles")
    .select("id, category")
    .eq("id", params.booking.vehicle_id)
    .maybeSingle();

  if (vehicleError || !vehicle) {
    return { error: "Fahrzeug zur Buchung nicht gefunden." };
  }

  const { overlaps, error: overlapError } = await findOverlappingBookings({
    vehicleId: params.booking.vehicle_id,
    startDate: params.booking.end_date,
    endDate: params.desiredEndDate,
    startTime: params.booking.end_time,
    endTime: params.booking.end_time,
    excludeId: params.booking.id,
  });

  if (overlapError) {
    console.error("buildExtensionQuote:overlap", overlapError);
    return { error: "Verfügbarkeit konnte nicht geprüft werden. Bitte erneut versuchen." };
  }

  const available = overlaps.length === 0;
  const category = String(vehicle.category ?? "");
  const rates = await listPublicCategoryRates();
  const flatDailyRate =
    rates.find((row) => row.category === category)?.daily_rate ?? null;
  const price = await resolvePublicBasePrice({
    category,
    start: params.booking.end_date,
    end: params.desiredEndDate,
    flatDailyRate:
      flatDailyRate == null || Number.isNaN(Number(flatDailyRate))
        ? null
        : Number(flatDailyRate),
  });

  return {
    quote: {
      desiredEndDate: params.desiredEndDate,
      nights,
      available,
      priceTotal: available ? price.baseTotal : null,
      dailyAverage: available ? price.dailyRate : null,
      seasonal: Boolean(price.seasonal),
    },
  };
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
  revalidatePath("/dashboard/service");
  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  return {
    success:
      "Danke! Dein Rückrufwunsch ist beim CarWo-Verkaufsteam eingegangen. Wir melden uns.",
  };
}

export type ExtensionQuoteActionState = {
  error?: string;
  quote?: ExtensionQuoteResult;
};

export async function quoteExtensionInquiryAction(
  desiredEndDateRaw: string,
): Promise<ExtensionQuoteActionState> {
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

  const desiredEndDate = parseIsoDate(desiredEndDateRaw);
  if (!desiredEndDate) {
    return { error: "Bitte ein gültiges Wunsch-Enddatum wählen." };
  }
  if (desiredEndDate <= booking.end_date) {
    return {
      error: "Das Wunsch-Enddatum muss nach dem aktuellen Mietende liegen.",
    };
  }

  const built = await buildExtensionQuote({ booking, desiredEndDate });
  if (built.error || !built.quote) {
    return { error: built.error ?? "Preis konnte nicht ermittelt werden." };
  }
  return { quote: built.quote };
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

  const built = await buildExtensionQuote({ booking, desiredEndDate });
  if (built.error || !built.quote) {
    return { error: built.error ?? "Verfügbarkeit konnte nicht geprüft werden." };
  }

  const insertError = await insertInquiry({
    booking_id: booking.id,
    vehicle_id: booking.vehicle_id,
    inquiry_type: "extension",
    desired_end_date: desiredEndDate,
    customer_phone: customerPhone,
    customer_email: customerEmail,
    message: mergeExtensionMessage(message, built.quote),
    // Sofortpreis der Verlängerung (Feld wird bei Kauf für Cashback genutzt)
    calculated_cashback:
      built.quote.available && built.quote.priceTotal != null
        ? built.quote.priceTotal
        : null,
  });

  if (insertError) {
    return { error: "Anfrage konnte nicht gesendet werden. Bitte erneut versuchen." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/service");
  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  return {
    success:
      "Danke! Deine Verlängerungsanfrage ist bei CarWo eingegangen – wir bestätigen dir den Zeitraum.",
  };
}

export type DamageReportActionState = {
  error?: string;
  success?: string;
};

export async function submitDamageReportAction(
  _prev: DamageReportActionState,
  formData: FormData,
): Promise<DamageReportActionState> {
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

  if (
    !canRenterReportTripDamage({
      startDate: booking.start_date,
      returnedAt: booking.returned_at,
    })
  ) {
    return {
      error:
        "Schäden vor Abfahrt dokumentiert CarWo bei der Übergabe. In der App nur unterwegs melden.",
    };
  }

  const kindRaw = String(formData.get("kind") ?? "").trim();
  // Nur Unterwegs-Schäden – Vorschäden gehören in die Übergabeprotokolle.
  if (kindRaw !== "unterwegs") {
    return { error: "In der App kannst du nur Schäden unterwegs melden." };
  }
  const note = String(formData.get("note") ?? "").trim();
  if (note.length < 3) {
    return { error: "Bitte kurz beschreiben, was du gesehen hast." };
  }

  const photo = formData.get("photo");
  if (!(photo instanceof File) || photo.size === 0) {
    return { error: "Bitte ein Foto von Kamera oder Galerie hinzufügen." };
  }

  const { uploadCarwoAsset } = await import("@/lib/admin/storage");
  const uploaded = await uploadCarwoAsset(photo, "damage");
  if ("error" in uploaded) return { error: uploaded.error };

  const supabase = createAdminClient();
  const { data: report, error } = await supabase
    .from("damage_reports")
    .insert({
      booking_id: booking.id,
      vehicle_id: booking.vehicle_id,
      kind: "unterwegs",
      note,
      photo_url: uploaded.url,
      status: "neu",
    })
    .select("id")
    .single();

  if (error || !report) {
    console.error("submitDamageReportAction", error?.message);
    return { error: "Meldung konnte nicht gespeichert werden." };
  }

  const { error: messageError } = await supabase
    .from("damage_report_messages")
    .insert({
      damage_report_id: report.id,
      author_role: "mieter",
      body: note,
      photo_url: uploaded.url,
    });

  if (messageError) {
    console.error("submitDamageReportAction:message", messageError.message);
    return { error: "Chat-Nachricht konnte nicht gespeichert werden." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/service");
  revalidatePath("/admin/damage-reports");
  return { success: "Danke – deine Schadenmeldung ist bei CarWo eingegangen." };
}

export type DamageChatActionState = {
  error?: string;
  success?: string;
};

export async function replyToDamageReportAction(
  _prev: DamageChatActionState,
  formData: FormData,
): Promise<DamageChatActionState> {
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

  const reportId = String(formData.get("report_id") ?? "").trim();
  if (!reportId) {
    return { error: "Schadensvorgang fehlt." };
  }

  const body = String(formData.get("body") ?? "").trim();
  const photo = formData.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;

  if (body.length < 1 && !hasPhoto) {
    return { error: "Bitte Text oder Foto senden." };
  }

  const supabase = createAdminClient();
  const { data: report, error: reportError } = await supabase
    .from("damage_reports")
    .select("id, booking_id, status")
    .eq("id", reportId)
    .eq("booking_id", booking.id)
    .maybeSingle();

  if (reportError || !report) {
    return { error: "Schadensvorgang nicht gefunden." };
  }
  if (report.status === "geschlossen") {
    return { error: "Dieser Vorgang ist bereits geschlossen." };
  }

  let photoUrl: string | null = null;
  if (hasPhoto) {
    const { uploadCarwoAsset } = await import("@/lib/admin/storage");
    const uploaded = await uploadCarwoAsset(photo, "damage");
    if ("error" in uploaded) return { error: uploaded.error };
    photoUrl = uploaded.url;
  }

  const { error: messageError } = await supabase
    .from("damage_report_messages")
    .insert({
      damage_report_id: report.id,
      author_role: "mieter",
      body,
      photo_url: photoUrl,
    });

  if (messageError) {
    console.error("replyToDamageReportAction", messageError.message);
    return { error: "Nachricht konnte nicht gesendet werden." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/service");
  revalidatePath("/admin/damage-reports");
  return { success: "Nachricht gesendet." };
}

export type LoyaltyDismissState = {
  error?: string;
  success?: string;
};

export async function dismissLoyaltyOfferAction(
  offerId: string,
): Promise<LoyaltyDismissState> {
  let session;
  try {
    session = await requireRenterSession();
  } catch {
    return { error: "Nicht autorisiert." };
  }
  if (!isSupabaseConfigured()) return { error: "Datenbank nicht konfiguriert." };

  const supabase = createAdminClient();
  const { error } = await supabase.from("loyalty_offer_dismissals").upsert(
    {
      booking_id: session.bookingId,
      offer_id: offerId,
    },
    { onConflict: "booking_id,offer_id" },
  );
  if (error) {
    console.error("dismissLoyaltyOfferAction", error.message);
    return { error: "Konnte nicht ausgeblendet werden." };
  }
  revalidatePath("/dashboard");
  return { success: "Hinweis ausgeblendet." };
}

export type ReviewActionState = {
  error?: string;
  success?: string;
};

async function hasExistingReview(bookingId: string): Promise<boolean> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("reviews_feedback")
    .select("id")
    .eq("booking_id", bookingId)
    .limit(1)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    console.error("hasExistingReview", error.message);
    return true;
  }
  return Boolean(data);
}

function revalidateReviewPaths() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/service");
  revalidatePath("/admin");
  revalidatePath("/admin/feedback");
}

export async function submitFiveStarReviewAction(): Promise<ReviewActionState> {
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

  if (await hasExistingReview(booking.id)) {
    return { error: "Für diese Vermietung liegt bereits eine Bewertung vor." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("reviews_feedback").insert({
    booking_id: booking.id,
    vehicle_id: booking.vehicle_id,
    rating: 5,
    redirected_to_google: true,
    feedback_text: null,
    contact_requested: false,
    status: "neu",
  });

  if (error) {
    console.error("submitFiveStarReviewAction", error.message);
    if (error.code === "23505") {
      return { error: "Für diese Vermietung liegt bereits eine Bewertung vor." };
    }
    return { error: "Bewertung konnte nicht gespeichert werden. Bitte erneut versuchen." };
  }

  revalidateReviewPaths();
  return { success: "5-Sterne-Bewertung gespeichert." };
}

export async function submitInternalFeedbackAction(input: {
  rating: number;
  feedbackText: string;
  contactRequested: boolean;
}): Promise<ReviewActionState> {
  let session;
  try {
    session = await requireRenterSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  if (!isSupabaseConfigured()) {
    return { error: "Datenbank ist nicht konfiguriert. Bitte später erneut versuchen." };
  }

  const rating = Math.trunc(input.rating);
  if (!Number.isFinite(rating) || rating < 1 || rating > 4) {
    return { error: "Bitte eine Bewertung zwischen 1 und 4 Sternen wählen." };
  }

  const feedbackText = String(input.feedbackText ?? "").trim();
  if (!feedbackText) {
    return { error: "Bitte beschreibe kurz, was wir verbessern können." };
  }

  const booking = await loadBookingForSession(session.bookingId);
  if (!booking) {
    return { error: "Buchung nicht gefunden. Bitte erneut anmelden." };
  }

  if (await hasExistingReview(booking.id)) {
    return { error: "Für diese Vermietung liegt bereits eine Bewertung vor." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("reviews_feedback").insert({
    booking_id: booking.id,
    vehicle_id: booking.vehicle_id,
    rating,
    redirected_to_google: false,
    feedback_text: feedbackText,
    contact_requested: Boolean(input.contactRequested),
    status: "neu",
  });

  if (error) {
    console.error("submitInternalFeedbackAction", error.message);
    if (error.code === "23505") {
      return { error: "Für diese Vermietung liegt bereits eine Bewertung vor." };
    }
    return { error: "Feedback konnte nicht gesendet werden. Bitte erneut versuchen." };
  }

  revalidateReviewPaths();
  return {
    success:
      "Vielen Dank! Deine Rückmeldung ging direkt an unsere Teamleitung in Dresden.",
  };
}
