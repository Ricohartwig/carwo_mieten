"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import {
  buildDamageThreadSummary,
  sendDamageClosedWorkshopEmail,
} from "@/lib/damage/workshop-email";
import { sendPushForBooking } from "@/lib/journey/send";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  DAMAGE_WORKSHOP_EMAIL,
  type DamageReport,
  type DamageReportMessage,
  type DamageReportStatus,
} from "@/types/database";
import { revalidatePath } from "next/cache";

const STATUSES: DamageReportStatus[] = [
  "neu",
  "gesehen",
  "ersatzteil_bestellt",
  "geschlossen",
];

export type DamageAdminState = {
  error?: string;
  success?: string;
};

export async function updateDamageReportStatusAction(
  id: string,
  status: string,
): Promise<DamageAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert." };
  }

  if (!STATUSES.includes(status as DamageReportStatus)) {
    return { error: "Ungültiger Status." };
  }

  if (status === "geschlossen") {
    return {
      error:
        "Abschluss nur über „Behoben“ mit Bestätigung der Schadenrechnung.",
    };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("damage_reports")
      .update({
        status,
        closed_at: null,
        closed_by_email: null,
        closed_summary: null,
        invoice_confirmed_at: null,
        invoice_confirmed_by_email: null,
      })
      .eq("id", id)
      .neq("status", "geschlossen");

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/damage-reports");
    revalidatePath("/dashboard/service");
    return { success: "Status aktualisiert." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}

export async function replyAsStaffToDamageReportAction(
  _prev: DamageAdminState,
  formData: FormData,
): Promise<DamageAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert." };
  }

  const reportId = String(formData.get("report_id") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const photo = formData.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;

  if (!reportId) return { error: "Schadensvorgang fehlt." };
  if (body.length < 1 && !hasPhoto) {
    return { error: "Bitte Text oder Foto senden." };
  }

  const supabase = createAdminClient();
  const { data: report, error: reportError } = await supabase
    .from("damage_reports")
    .select("id, status, booking_id")
    .eq("id", reportId)
    .maybeSingle();

  if (reportError || !report) {
    return { error: "Schadensvorgang nicht gefunden." };
  }
  if (report.status === "geschlossen") {
    return { error: "Behobene Vorgänge können nicht beantwortet werden." };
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
      damage_report_id: reportId,
      author_role: "mitarbeiter",
      body,
      photo_url: photoUrl,
    });

  if (messageError) {
    return { error: messageError.message };
  }

  if (report.status === "neu") {
    await supabase
      .from("damage_reports")
      .update({ status: "gesehen" })
      .eq("id", reportId);
  }

  const bookingId = String(report.booking_id ?? "").trim();
  if (bookingId) {
    const preview =
      body.trim() ||
      (hasPhoto ? "Neues Foto von CarWo" : "Neue Nachricht von CarWo");
    const pushBody =
      preview.length > 120 ? `${preview.slice(0, 117)}…` : preview;
    try {
      await sendPushForBooking({
        bookingId,
        title: "Antwort zu deinem Schaden",
        body: pushBody,
        targetPath: "/dashboard/service?tab=werkstatt",
      });
    } catch (err) {
      console.error("replyAsStaffToDamageReportAction:push", err);
    }
  }

  revalidatePath("/admin/damage-reports");
  revalidatePath("/admin");
  revalidatePath("/dashboard/service");
  return { success: "Antwort gesendet." };
}

export async function closeDamageReportAction(
  id: string,
  options?: { invoiceConfirmed?: boolean },
): Promise<DamageAdminState> {
  let actorEmail: string;
  try {
    const actor = await requireAdminSession();
    actorEmail = actor.email;
  } catch {
    return { error: "Nicht autorisiert." };
  }

  if (!options?.invoiceConfirmed) {
    return {
      error:
        "Schaden kann erst abgeschlossen werden, wenn bestätigt ist, dass dem Kunden eine Schadenrechnung ausgestellt wurde.",
    };
  }

  const supabase = createAdminClient();
  const { data: row, error } = await supabase
    .from("damage_reports")
    .select(
      "*, bookings(id, booking_number, customer_name), vehicles(id, name, license_plate), damage_report_messages(*)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !row) {
    return { error: error?.message ?? "Schadensvorgang nicht gefunden." };
  }

  const report = row as DamageReport & {
    bookings: {
      id: string;
      booking_number: string;
      customer_name: string;
    } | null;
    vehicles: {
      id: string;
      name: string;
      license_plate: string | null;
    } | null;
    damage_report_messages?: DamageReportMessage[] | null;
  };

  if (report.status === "geschlossen") {
    return { error: "Vorgang ist bereits behoben." };
  }

  if (!report.bookings || !report.vehicles) {
    return { error: "Buchung oder Fahrzeug zum Vorgang fehlt." };
  }

  const messages = [...(report.damage_report_messages ?? [])].sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  );

  const closedAt = new Date().toISOString();
  const closedReport: DamageReport = {
    id: report.id,
    booking_id: report.booking_id,
    vehicle_id: report.vehicle_id,
    kind: report.kind,
    note: report.note,
    photo_url: report.photo_url,
    status: "geschlossen",
    closed_at: closedAt,
    closed_by_email: actorEmail,
    closed_summary: null,
    invoice_confirmed_at: closedAt,
    invoice_confirmed_by_email: actorEmail,
    created_at: report.created_at,
  };

  const summary = buildDamageThreadSummary({
    report: closedReport,
    messages,
    booking: report.bookings,
    vehicle: report.vehicles,
  });

  closedReport.closed_summary = summary;

  const { error: updateError } = await supabase
    .from("damage_reports")
    .update({
      status: "geschlossen",
      closed_at: closedAt,
      closed_by_email: actorEmail,
      closed_summary: summary,
      invoice_confirmed_at: closedAt,
      invoice_confirmed_by_email: actorEmail,
    })
    .eq("id", id);

  if (updateError) {
    return { error: updateError.message };
  }

  const mail = await sendDamageClosedWorkshopEmail({
    report: closedReport,
    messages,
    booking: report.bookings,
    vehicle: report.vehicles,
    to: DAMAGE_WORKSHOP_EMAIL,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/damage-reports");
  revalidatePath(`/admin/vehicles/${report.vehicle_id}/history`);
  revalidatePath(`/admin/bookings/${report.booking_id}`);
  revalidatePath("/dashboard/service");

  if (!mail.ok) {
    return {
      success: `Als behoben markiert (${actorEmail}). Werkstatt-Mail fehlgeschlagen: ${mail.error ?? "unbekannt"}`,
    };
  }

  return {
    success: `Als behoben markiert von ${actorEmail}. E-Mail an ${DAMAGE_WORKSHOP_EMAIL} gesendet.`,
  };
}
