"use server";

import { generateVoucherCode } from "@/lib/admin/voucher-code";
import {
  applyVoucherEmailTemplate,
  DEFAULT_VOUCHER_EMAIL_BODY,
  DEFAULT_VOUCHER_EMAIL_SUBJECT,
  sendVoucherEmail,
} from "@/lib/admin/voucher-email";
import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDateDe, formatEuro } from "@/lib/utils/format";
import type { VoucherKind, VoucherStatus } from "@/types/database";
import { VOUCHER_KINDS, VOUCHER_STATUSES } from "@/types/database";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type VoucherAdminState = {
  error?: string;
  success?: string;
  voucherId?: string;
};

const KIND_VALUES = new Set(VOUCHER_KINDS.map((item) => item.value));
const STATUS_VALUES = new Set(VOUCHER_STATUSES.map((item) => item.value));

function revalidateVoucherPaths(id?: string) {
  revalidatePath("/admin/referrals");
  revalidatePath("/admin/referrals/vouchers");
  if (id) {
    revalidatePath(`/admin/referrals/vouchers/${id}`);
    revalidatePath(`/admin/print/gutschein/${id}`);
  }
}

function readOptional(formData: FormData, key: string): string | null {
  const value = String(formData.get(key) ?? "").trim();
  return value || null;
}

function parseAmount(raw: FormDataEntryValue | null): number | null {
  const text = String(raw ?? "")
    .trim()
    .replace(",", ".");
  if (!text) return null;
  const amount = Number(text);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100) / 100;
}

function parseKind(raw: FormDataEntryValue | null): VoucherKind {
  const value = String(raw ?? "").trim() as VoucherKind;
  return KIND_VALUES.has(value) ? value : "goodwill";
}

function parseStatus(raw: FormDataEntryValue | null): VoucherStatus {
  const value = String(raw ?? "").trim() as VoucherStatus;
  return STATUS_VALUES.has(value) ? value : "issued";
}

function parsePayload(formData: FormData) {
  const amount = parseAmount(formData.get("amount_eur"));
  const recipientName = String(formData.get("recipient_name") ?? "").trim();
  const title =
    String(formData.get("title") ?? "").trim() || "CarWo Gutschein";

  return {
    kind: parseKind(formData.get("kind")),
    title,
    message: readOptional(formData, "message"),
    amount_eur: amount,
    recipient_name: recipientName,
    recipient_email: readOptional(formData, "recipient_email"),
    recipient_phone: readOptional(formData, "recipient_phone"),
    customer_id: readOptional(formData, "customer_id"),
    booking_id: readOptional(formData, "booking_id"),
    referral_id: readOptional(formData, "referral_id"),
    valid_until: readOptional(formData, "valid_until"),
    status: parseStatus(formData.get("status")),
    notes: readOptional(formData, "notes"),
    custom_code: readOptional(formData, "custom_code"),
  };
}

export async function createVoucherAction(
  _prev: VoucherAdminState,
  formData: FormData,
): Promise<VoucherAdminState> {
  let actorEmail: string;
  try {
    const actor = await requireAdminSession();
    actorEmail = actor.email;
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const payload = parsePayload(formData);
  if (!payload.recipient_name) {
    return { error: "Empfängername ist Pflicht." };
  }
  if (payload.amount_eur == null) {
    return { error: "Bitte einen gültigen Betrag angeben." };
  }

  const supabase = createAdminClient();
  const { data: existingRows } = await supabase.from("vouchers").select("code");
  const existingCodes = (existingRows ?? []).map((row) =>
    String((row as { code: string }).code),
  );

  let code =
    payload.custom_code?.toUpperCase().replace(/\s+/g, "-") ??
    generateVoucherCode(existingCodes);

  if (existingCodes.some((item) => item.toUpperCase() === code)) {
    if (payload.custom_code) {
      return { error: `Code ${code} ist bereits vergeben.` };
    }
    code = generateVoucherCode(existingCodes);
  }

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("vouchers")
    .insert({
      code,
      kind: payload.kind,
      title: payload.title,
      message: payload.message,
      amount_eur: payload.amount_eur,
      recipient_name: payload.recipient_name,
      recipient_email: payload.recipient_email,
      recipient_phone: payload.recipient_phone,
      customer_id: payload.customer_id,
      booking_id: payload.booking_id,
      referral_id: payload.referral_id,
      valid_until: payload.valid_until,
      status: payload.status,
      notes: payload.notes,
      created_by_email: actorEmail,
      updated_at: now,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("createVoucherAction", error?.message);
    return {
      error: `Gutschein konnte nicht angelegt werden: ${error?.message ?? "Unbekannt"}`,
    };
  }

  revalidateVoucherPaths(data.id);
  redirect(`/admin/referrals/vouchers/${data.id}?created=1`);
}

export async function updateVoucherAction(
  id: string,
  _prev: VoucherAdminState,
  formData: FormData,
): Promise<VoucherAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const payload = parsePayload(formData);
  if (!payload.recipient_name) {
    return { error: "Empfängername ist Pflicht." };
  }
  if (payload.amount_eur == null) {
    return { error: "Bitte einen gültigen Betrag angeben." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("vouchers")
    .update({
      kind: payload.kind,
      title: payload.title,
      message: payload.message,
      amount_eur: payload.amount_eur,
      recipient_name: payload.recipient_name,
      recipient_email: payload.recipient_email,
      recipient_phone: payload.recipient_phone,
      customer_id: payload.customer_id,
      booking_id: payload.booking_id,
      referral_id: payload.referral_id,
      valid_until: payload.valid_until,
      status: payload.status,
      notes: payload.notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    console.error("updateVoucherAction", error.message);
    return { error: `Speichern fehlgeschlagen: ${error.message}` };
  }

  revalidateVoucherPaths(id);
  return { success: "Gutschein gespeichert." };
}

export async function markVoucherRedeemedAction(
  id: string,
  note?: string,
): Promise<VoucherAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("vouchers")
    .update({
      status: "redeemed",
      redeemed_at: now,
      redeemed_note: note?.trim() || null,
      updated_at: now,
    })
    .eq("id", id);

  if (error) {
    console.error("markVoucherRedeemedAction", error.message);
    return { error: `Einlösung fehlgeschlagen: ${error.message}` };
  }

  revalidateVoucherPaths(id);
  return { success: "Gutschein als eingelöst markiert." };
}

export async function voidVoucherAction(
  id: string,
): Promise<VoucherAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("vouchers")
    .update({
      status: "void",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    console.error("voidVoucherAction", error.message);
    return { error: `Storno fehlgeschlagen: ${error.message}` };
  }

  revalidateVoucherPaths(id);
  return { success: "Gutschein storniert." };
}

export async function sendVoucherEmailAction(
  id: string,
  _prev: VoucherAdminState,
  formData: FormData,
): Promise<VoucherAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const supabase = createAdminClient();
  const { data: voucher, error: loadError } = await supabase
    .from("vouchers")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (loadError || !voucher) {
    return { error: "Gutschein nicht gefunden." };
  }

  const to =
    String(formData.get("to") ?? "").trim() ||
    String(voucher.recipient_email ?? "").trim();
  if (!to || !to.includes("@")) {
    return { error: "Bitte eine gültige Empfänger-E-Mail angeben." };
  }

  const amountLabel = formatEuro(Number(voucher.amount_eur));
  const vars = {
    name: String(voucher.recipient_name),
    code: String(voucher.code),
    amount: amountLabel,
    valid_until: voucher.valid_until
      ? formatDateDe(String(voucher.valid_until))
      : "unbegrenzt",
    message: String(voucher.message ?? "").trim() || "Viel Freude damit!",
    title: String(voucher.title ?? "CarWo Gutschein"),
  };

  const subjectTemplate =
    String(formData.get("subject") ?? "").trim() ||
    DEFAULT_VOUCHER_EMAIL_SUBJECT;
  const bodyTemplate =
    String(formData.get("body") ?? "").trim() || DEFAULT_VOUCHER_EMAIL_BODY;

  const subject = applyVoucherEmailTemplate(subjectTemplate, vars);
  const body = applyVoucherEmailTemplate(bodyTemplate, vars);

  const sent = await sendVoucherEmail({
    to,
    subject,
    body,
    code: vars.code,
    amountLabel,
  });

  if (!sent.ok) {
    return { error: sent.error };
  }

  const now = new Date().toISOString();
  await supabase
    .from("vouchers")
    .update({
      recipient_email: to,
      email_sent_at: now,
      status: voucher.status === "draft" ? "issued" : voucher.status,
      updated_at: now,
    })
    .eq("id", id);

  revalidateVoucherPaths(id);
  return { success: `E-Mail an ${to} gesendet.` };
}

/** Legt aus einer Empfehlungs-Einlösung einen 50-€-Gutschein an und öffnet ihn. */
export async function createReferralRewardVoucherAction(
  referralId: string,
): Promise<VoucherAdminState> {
  let actorEmail: string;
  try {
    const actor = await requireAdminSession();
    actorEmail = actor.email;
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const supabase = createAdminClient();
  const { data: referral, error: loadError } = await supabase
    .from("referrals")
    .select(
      "id, referrer_name, referral_code, referrer_reward_text, booking_id, bookings(customer_name, customer_email, customer_phone, customer_id)",
    )
    .eq("id", referralId)
    .maybeSingle();

  if (loadError || !referral) {
    return { error: "Empfehlungscode nicht gefunden." };
  }

  const bookingRaw = referral.bookings as
    | {
        customer_name: string | null;
        customer_email: string | null;
        customer_phone: string | null;
        customer_id: string | null;
      }
    | {
        customer_name: string | null;
        customer_email: string | null;
        customer_phone: string | null;
        customer_id: string | null;
      }[]
    | null;
  const booking = Array.isArray(bookingRaw) ? bookingRaw[0] ?? null : bookingRaw;

  const { data: existingRows } = await supabase.from("vouchers").select("code");
  const existingCodes = (existingRows ?? []).map((row) =>
    String((row as { code: string }).code),
  );
  const code = generateVoucherCode(existingCodes);
  const now = new Date().toISOString();
  const validUntil = new Date();
  validUntil.setFullYear(validUntil.getFullYear() + 1);
  const validUntilIso = validUntil.toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("vouchers")
    .insert({
      code,
      kind: "referral_reward",
      title: "Empfehlungs-Belohnung",
      message: `Danke, dass du CarWo weiterempfiehlst (Code ${String(referral.referral_code)}). ${String(referral.referrer_reward_text ?? "50 € Gutschein")}.`,
      amount_eur: 50,
      recipient_name:
        String(referral.referrer_name) ||
        booking?.customer_name ||
        "CarWo-Kunde",
      recipient_email: booking?.customer_email ?? null,
      recipient_phone: booking?.customer_phone ?? null,
      customer_id: booking?.customer_id ?? null,
      booking_id: referral.booking_id ?? null,
      referral_id: referral.id,
      valid_until: validUntilIso,
      status: "issued",
      notes: `Automatisch aus Empfehlung ${String(referral.referral_code)}`,
      created_by_email: actorEmail,
      updated_at: now,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("createReferralRewardVoucherAction", error?.message);
    return {
      error: `Gutschein konnte nicht angelegt werden: ${error?.message ?? "Unbekannt"}`,
    };
  }

  revalidateVoucherPaths(data.id);
  redirect(`/admin/referrals/vouchers/${data.id}?created=1`);
}
