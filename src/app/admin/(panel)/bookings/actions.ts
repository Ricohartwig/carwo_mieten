"use server";

import {
  findOverlappingBookings,
  type OverlappingBooking,
} from "@/lib/admin/booking-overlap";
import {
  buildBookingPaymentSchedule,
  paymentKindColumn,
  paymentSettingsFromMap,
  type BookingPaymentKind,
} from "@/lib/admin/booking-payments";
import {
  applyPaymentReminderTemplate,
  buildPaymentReminderVars,
  paymentReminderSettingsFromMap,
  sendPaymentReminderEmail,
} from "@/lib/admin/payment-reminder";
import {
  evaluateRentalRules,
  rentalRulesFromMap,
} from "@/lib/admin/rental-rules";
import {
  isValidTimeHHMM,
  normalizeTimeHHMM,
} from "@/lib/admin/rental-times";
import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateAccessCode } from "@/lib/utils/code-generator";
import type { BookingLifecycleStatus } from "@/types/database";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const LIFECYCLE_STATUSES = new Set<BookingLifecycleStatus>([
  "anfrage",
  "confirmed",
  "storniert",
]);

const PAYMENT_KINDS = new Set<BookingPaymentKind>([
  "down_payment",
  "balance",
  "deposit",
]);

export type BookingActionState = {
  error?: string;
  success?: string;
  bookingId?: string;
  accessCode?: string;
  regenerated?: boolean;
  /** Soft-Warnung: Speichern erst nach Bestätigung möglich */
  overlapWarning?: boolean;
  overlaps?: OverlappingBooking[];
  /** Hinweis: nur Anfrage wegen Mietregeln */
  ruleNotice?: string;
};

async function loadRentalRules() {
  const supabase = createAdminClient();
  const { data } = await supabase.from("rental_settings").select("key, value");
  return rentalRulesFromMap(
    Object.fromEntries(
      (data ?? []).map((row) => [String(row.key), String(row.value)]),
    ),
  );
}

function applyRentalRulesToPayload(params: {
  startDate: string;
  endDate: string;
  bookingStatus: BookingLifecycleStatus;
  rules: Awaited<ReturnType<typeof loadRentalRules>>;
}): {
  bookingStatus: BookingLifecycleStatus;
  ruleNotice?: string;
  forcedInquiry: boolean;
} {
  if (params.bookingStatus === "storniert") {
    return { bookingStatus: params.bookingStatus, forcedInquiry: false };
  }

  const evaluation = evaluateRentalRules({
    startDate: params.startDate,
    endDate: params.endDate,
    rules: params.rules,
  });

  if (!evaluation.requiresInquiry) {
    return { bookingStatus: params.bookingStatus, forcedInquiry: false };
  }

  return {
    bookingStatus: "anfrage",
    forcedInquiry: true,
    ruleNotice: [
      ...evaluation.violations.map((v) => v.message),
      evaluation.customerNotice,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

function wantsOverlapOverride(formData: FormData): boolean {
  return formData.get("confirm_overlap") === "true";
}

async function checkVehicleOverlap(params: {
  vehicleId: string;
  startDate: string;
  endDate: string;
  startTime?: string | null;
  endTime?: string | null;
  excludeId?: string;
  formData: FormData;
}): Promise<BookingActionState | null> {
  if (wantsOverlapOverride(params.formData)) return null;

  const result = await findOverlappingBookings({
    vehicleId: params.vehicleId,
    startDate: params.startDate,
    endDate: params.endDate,
    startTime: params.startTime,
    endTime: params.endTime,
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

function parseSelectedExtraIds(formData: FormData): string[] {
  const ids = formData
    .getAll("extra_ids")
    .map((value) => String(value ?? "").trim())
    .filter(Boolean);
  return [...new Set(ids)];
}

/** Ersetzt die Zusatzleistungen einer Buchung; speichert Katalogpreis als Snapshot. */
async function syncBookingExtras(
  bookingId: string,
  formData: FormData,
): Promise<string | null> {
  const selectedIds = parseSelectedExtraIds(formData);
  const supabase = createAdminClient();

  const { data: catalog, error: catalogError } = await supabase
    .from("rental_extras")
    .select("id, price, is_active");

  if (catalogError) {
    return `Extras konnten nicht geladen werden: ${catalogError.message}`;
  }

  const byId = new Map(
    (catalog ?? []).map((row) => [
      String(row.id),
      { price: Number(row.price), is_active: Boolean(row.is_active) },
    ]),
  );

  const { error: deleteError } = await supabase
    .from("booking_extras")
    .delete()
    .eq("booking_id", bookingId);

  if (deleteError) {
    return `Extras konnten nicht aktualisiert werden: ${deleteError.message}`;
  }

  if (selectedIds.length === 0) return null;

  const rows: Array<{
    booking_id: string;
    extra_id: string;
    quantity: number;
    unit_price: number;
  }> = [];

  for (const extraId of selectedIds) {
    const extra = byId.get(extraId);
    if (!extra) {
      return "Mindestens ein gewähltes Extra existiert nicht mehr.";
    }
    if (!Number.isFinite(extra.price) || extra.price < 0) {
      return "Extra-Preis ist ungültig.";
    }
    rows.push({
      booking_id: bookingId,
      extra_id: extraId,
      quantity: 1,
      unit_price: extra.price,
    });
  }

  const { error: insertError } = await supabase
    .from("booking_extras")
    .insert(rows);

  if (insertError) {
    return `Extras speichern fehlgeschlagen: ${insertError.message}`;
  }
  return null;
}

function buildPayload(
  formData: FormData,
  options: { requireEmail: boolean } = { requireEmail: true },
) {
  const customerName = String(formData.get("customer_name") ?? "").trim();
  const customerEmail = parseOptionalEmail(formData.get("customer_email"));
  const customerPhone =
    String(formData.get("customer_phone") ?? "").trim() || null;
  const customerIdRaw = String(formData.get("customer_id") ?? "").trim();
  const customerId = customerIdRaw || null;
  const bookingNumber = String(formData.get("booking_number") ?? "")
    .trim()
    .toUpperCase();
  const vehicleId = String(formData.get("vehicle_id") ?? "").trim();
  const startDate = parseIsoDate(formData.get("start_date"));
  const endDate = parseIsoDate(formData.get("end_date"));
  const startTimeRaw = String(formData.get("start_time") ?? "").trim();
  const endTimeRaw = String(formData.get("end_time") ?? "").trim();
  const startTime = normalizeTimeHHMM(startTimeRaw);
  const endTime = normalizeTimeHHMM(endTimeRaw);
  const bookingStatusRaw = String(formData.get("booking_status") ?? "")
    .trim()
    .toLowerCase();
  const bookingStatus = (
    LIFECYCLE_STATUSES.has(bookingStatusRaw as BookingLifecycleStatus)
      ? bookingStatusRaw
      : "confirmed"
  ) as BookingLifecycleStatus;
  const signedAt = parseIsoDate(formData.get("signed_at"));
  const adminNotes = String(formData.get("admin_notes") ?? "").trim() || null;
  const rentalPriceRaw = String(formData.get("rental_price") ?? "").trim();
  const rentalPrice = parseOptionalNumber(formData.get("rental_price"));
  const downPaymentPaid = formData.get("down_payment_paid") === "true";
  const balancePaid = formData.get("balance_paid") === "true";
  const depositPaid = formData.get("deposit_paid") === "true";
  const nowIso = new Date().toISOString();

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
  if (!startTime || !isValidTimeHHMM(startTime)) {
    return { error: "Abholzeit im Format HH:MM." } as const;
  }
  if (!endTime || !isValidTimeHHMM(endTime)) {
    return { error: "Rückgabezeit im Format HH:MM." } as const;
  }
  if (rentalPriceRaw && rentalPrice == null) {
    return { error: "Mietpreis muss eine gültige Zahl sein." } as const;
  }
  if (rentalPrice != null && rentalPrice < 0) {
    return { error: "Mietpreis darf nicht negativ sein." } as const;
  }

  return {
    payload: {
      customer_id: customerId,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      booking_number: bookingNumber,
      vehicle_id: vehicleId,
      start_date: startDate,
      end_date: endDate,
      start_time: startTime,
      end_time: endTime,
      booking_status: bookingStatus,
      signed_at: signedAt,
      admin_notes: adminNotes,
      rental_price: rentalPrice,
      down_payment_paid_at: downPaymentPaid ? nowIso : null,
      balance_paid_at: balancePaid ? nowIso : null,
      deposit_paid_at: depositPaid ? nowIso : null,
    },
    paymentFlags: {
      downPaymentPaid,
      balancePaid,
      depositPaid,
    },
  } as const;
}

/** Beim Update bezahlte Zeitstempel behalten, wenn Checkbox weiter gesetzt. */
async function mergePaymentTimestamps(
  bookingId: string | undefined,
  payload: {
    down_payment_paid_at: string | null;
    balance_paid_at: string | null;
    deposit_paid_at: string | null;
  },
  flags: {
    downPaymentPaid: boolean;
    balancePaid: boolean;
    depositPaid: boolean;
  },
) {
  if (!bookingId) return payload;
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("bookings")
    .select("down_payment_paid_at, balance_paid_at, deposit_paid_at")
    .eq("id", bookingId)
    .maybeSingle();

  const keepOrSet = (
    paid: boolean,
    existing: string | null | undefined,
    next: string | null,
  ) => {
    if (!paid) return null;
    return existing || next;
  };

  return {
    ...payload,
    down_payment_paid_at: keepOrSet(
      flags.downPaymentPaid,
      data?.down_payment_paid_at,
      payload.down_payment_paid_at,
    ),
    balance_paid_at: keepOrSet(
      flags.balancePaid,
      data?.balance_paid_at,
      payload.balance_paid_at,
    ),
    deposit_paid_at: keepOrSet(
      flags.depositPaid,
      data?.deposit_paid_at,
      payload.deposit_paid_at,
    ),
  };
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

  const rules = await loadRentalRules();
  const ruled = applyRentalRulesToPayload({
    startDate: built.payload.start_date,
    endDate: built.payload.end_date,
    bookingStatus: built.payload.booking_status,
    rules,
  });

  const overlapBlock = await checkVehicleOverlap({
    vehicleId: built.payload.vehicle_id,
    startDate: built.payload.start_date,
    endDate: built.payload.end_date,
    startTime: built.payload.start_time,
    endTime: built.payload.end_time,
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
        booking_status: ruled.bookingStatus,
        access_code: accessCode,
        source: "admin",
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

    const extrasError = await syncBookingExtras(data.id, formData);
    if (extrasError) return { error: extrasError };

    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    revalidatePath("/admin/rental");
    revalidatePath(`/admin/print/${data.id}`);
    const inquiryQuery = ruled.forcedInquiry ? "&forced_inquiry=1" : "";
    // Direkt zum Zugangsblatt – mit Mietvertrag dem Kunden mitgeben.
    redirect(`/admin/print/${data.id}?created=1${inquiryQuery}`);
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

  const rules = await loadRentalRules();
  const ruled = applyRentalRulesToPayload({
    startDate: built.payload.start_date,
    endDate: built.payload.end_date,
    bookingStatus: built.payload.booking_status,
    rules,
  });

  const overlapBlock = await checkVehicleOverlap({
    vehicleId: built.payload.vehicle_id,
    startDate: built.payload.start_date,
    endDate: built.payload.end_date,
    startTime: built.payload.start_time,
    endTime: built.payload.end_time,
    excludeId: id,
    formData,
  });
  if (overlapBlock) return overlapBlock;

  const regenerate = formData.get("regenerate_code") === "true";
  const mergedPayments = await mergePaymentTimestamps(
    id,
    {
      down_payment_paid_at: built.payload.down_payment_paid_at,
      balance_paid_at: built.payload.balance_paid_at,
      deposit_paid_at: built.payload.deposit_paid_at,
    },
    built.paymentFlags,
  );
  const updatePayload: Record<string, unknown> = {
    ...built.payload,
    ...mergedPayments,
    booking_status: ruled.bookingStatus,
  };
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

    const extrasError = await syncBookingExtras(id, formData);
    if (extrasError) return { error: extrasError };

    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    revalidatePath(`/admin/bookings/${id}`);
    revalidatePath(`/admin/print/${id}`);
    revalidatePath("/admin/rental");

    const baseSuccess = regenerate
      ? "Vermietung gespeichert. Neuer Freischaltcode wurde erzeugt."
      : "Vermietung erfolgreich gespeichert.";

    return {
      success: ruled.ruleNotice
        ? `${baseSuccess} Als Anfrage gespeichert: ${ruled.ruleNotice}`
        : baseSuccess,
      bookingId: id,
      accessCode: newCode,
      regenerated: regenerate,
      ruleNotice: ruled.ruleNotice,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function setBookingPaymentPaidAction(
  bookingId: string,
  kind: BookingPaymentKind,
  paid: boolean,
): Promise<BookingActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  if (!bookingId) return { error: "Buchung fehlt." };
  if (!PAYMENT_KINDS.has(kind)) return { error: "Unbekannte Zahlungsart." };

  const column = paymentKindColumn(kind);
  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("bookings")
      .update({
        [column]: paid ? new Date().toISOString() : null,
      })
      .eq("id", bookingId);

    if (error) {
      return { error: `Zahlung konnte nicht aktualisiert werden: ${error.message}` };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    revalidatePath(`/admin/bookings/${bookingId}`);
    return {
      success: paid ? "Als bezahlt markiert." : "Zahlung zurückgesetzt.",
      bookingId,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function sendPaymentReminderAction(
  bookingId: string,
  kind: BookingPaymentKind,
): Promise<BookingActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  if (!bookingId) return { error: "Buchung fehlt." };
  if (!PAYMENT_KINDS.has(kind)) return { error: "Unbekannte Zahlungsart." };

  try {
    const supabase = createAdminClient();
    const [{ data: booking, error }, { data: settingRows }] = await Promise.all([
      supabase
        .from("bookings")
        .select(
          "id, customer_email, customer_name, booking_number, start_date, rental_price, signed_at, created_at, down_payment_paid_at, balance_paid_at, deposit_paid_at, booking_status",
        )
        .eq("id", bookingId)
        .maybeSingle(),
      supabase.from("rental_settings").select("key, value"),
    ]);

    if (error || !booking) {
      return { error: error?.message ?? "Buchung nicht gefunden." };
    }
    if (booking.booking_status === "storniert") {
      return { error: "Stornierte Buchung: keine Erinnerung." };
    }
    const email = String(booking.customer_email ?? "").trim();
    if (!email) return { error: "Kunden-E-Mail fehlt." };

    const settingsMap = Object.fromEntries(
      (settingRows ?? []).map((row) => [String(row.key), String(row.value ?? "")]),
    );
    const paymentSettings = paymentSettingsFromMap(settingsMap);
    const schedule = buildBookingPaymentSchedule(booking, paymentSettings);
    const installment = schedule.find((item) => item.kind === kind);
    if (!installment) return { error: "Zahlungsart nicht gefunden." };
    if (installment.isPaid) {
      return { error: `${installment.label} ist bereits bezahlt.` };
    }

    const template = paymentReminderSettingsFromMap(settingsMap);
    const vars = buildPaymentReminderVars({
      customerName: String(booking.customer_name ?? ""),
      bookingNumber: String(booking.booking_number ?? ""),
      kind,
      amount: installment.amount,
      dueDate: installment.dueDate,
    });
    const subject = applyPaymentReminderTemplate(template.subject, vars);
    const body = applyPaymentReminderTemplate(template.body, vars);

    const sent = await sendPaymentReminderEmail({
      to: email,
      subject,
      body,
    });
    if (!sent.ok) return { error: sent.error };

    revalidatePath(`/admin/bookings/${bookingId}`);
    return {
      success: `Erinnerung für ${installment.label} an ${email} gesendet.`,
      bookingId,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function setBookingLifecycleStatusAction(
  bookingId: string,
  status: BookingLifecycleStatus,
): Promise<BookingActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  if (!bookingId) return { error: "Buchung fehlt." };
  if (!LIFECYCLE_STATUSES.has(status)) {
    return { error: "Ungültiger Status." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("bookings")
      .update({ booking_status: status })
      .eq("id", bookingId);

    if (error) {
      return { error: `Status konnte nicht gesetzt werden: ${error.message}` };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    revalidatePath(`/admin/bookings/${bookingId}`);
    revalidatePath("/admin/belegungsplan");
    return { success: "Status aktualisiert.", bookingId };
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

export type ReturnActionState = {
  error?: string;
  success?: string;
};

/** Schaden bei Rücknahme dokumentieren (Foto + Text) – bleibt offen bis Admin „behoben“ setzt. */
export async function addReturnDamageAction(
  _prev: ReturnActionState,
  formData: FormData,
): Promise<ReturnActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const bookingId = String(formData.get("booking_id") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const photo = formData.get("photo");

  if (!bookingId) return { error: "Buchung fehlt." };
  if (note.length < 3) {
    return { error: "Bitte den Schaden kurz beschreiben (mind. 3 Zeichen)." };
  }
  if (!(photo instanceof File) || photo.size === 0) {
    return { error: "Bitte ein Foto hinzufügen." };
  }

  const supabase = createAdminClient();
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select("id, vehicle_id")
    .eq("id", bookingId)
    .maybeSingle();

  if (bookingError || !booking) {
    return { error: "Buchung nicht gefunden." };
  }

  const { uploadCarwoAsset } = await import("@/lib/admin/storage");
  const uploaded = await uploadCarwoAsset(photo, "damage");
  if ("error" in uploaded) return { error: uploaded.error };

  const { data: report, error } = await supabase
    .from("damage_reports")
    .insert({
      booking_id: booking.id,
      vehicle_id: booking.vehicle_id,
      kind: "ruecknahme",
      note,
      photo_url: uploaded.url,
      status: "neu",
    })
    .select("id")
    .single();

  if (error || !report) {
    return { error: error?.message ?? "Schaden konnte nicht gespeichert werden." };
  }

  const { error: messageError } = await supabase
    .from("damage_report_messages")
    .insert({
      damage_report_id: report.id,
      author_role: "mitarbeiter",
      body: note,
      photo_url: uploaded.url,
    });

  if (messageError) {
    return { error: messageError.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/damage-reports");
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath(`/admin/vehicles/${booking.vehicle_id}/history`);
  revalidatePath("/dashboard/vehicle");
  revalidatePath("/dashboard/service");

  return {
    success:
      "Schaden dokumentiert und bleibt offen, bis er im Dashboard als behoben markiert wird.",
  };
}

/** Rücknahme abschließen – möglich auch bei noch offenen Schäden. */
export async function completeReturnAction(
  bookingId: string,
): Promise<ReturnActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  if (!bookingId) return { error: "Buchung fehlt." };

  const supabase = createAdminClient();
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select("id, vehicle_id, returned_at")
    .eq("id", bookingId)
    .maybeSingle();

  if (bookingError || !booking) {
    return { error: "Buchung nicht gefunden." };
  }

  if (booking.returned_at) {
    return { success: "Rücknahme war bereits abgeschlossen." };
  }

  const returnedAt = new Date().toISOString();
  const { error } = await supabase
    .from("bookings")
    .update({ returned_at: returnedAt })
    .eq("id", bookingId);

  if (error) {
    return { error: `Rücknahme fehlgeschlagen: ${error.message}` };
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath(`/admin/vehicles/${booking.vehicle_id}/history`);

  return {
    success:
      "Rücknahme abgeschlossen. Offene Schäden bleiben bis „behoben“ im Dashboard sichtbar.",
  };
}
