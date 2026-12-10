"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import { uploadCarwoAsset } from "@/lib/admin/storage";
import {
  emptyChecklistState,
  mergeChecklist,
  type CheckValue,
  type ChecklistState,
} from "@/lib/handover/checklist";
import { formatIban, isValidIban } from "@/lib/handover/iban";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  HandoverIssueType,
  HandoverPhase,
  HandoverSketchView,
} from "@/types/handover";
import { revalidatePath } from "next/cache";

export type ProtocolActionState = {
  error?: string;
  success?: string;
  protocolId?: string;
  markerId?: string;
};

function revalidateProtocol(bookingId: string, protocolId: string) {
  revalidatePath(`/admin/protocols/${bookingId}`);
  revalidatePath(`/admin/protocols/${bookingId}/print`);
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath(`/admin/damage-reports`);
  revalidatePath(`/admin/vehicles`);
  void protocolId;
}

export async function saveProtocolFieldsAction(
  formData: FormData,
): Promise<ProtocolActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert." };
  }

  const protocolId = String(formData.get("protocol_id") ?? "");
  const bookingId = String(formData.get("booking_id") ?? "");
  if (!protocolId || !bookingId) return { error: "Protokoll fehlt." };

  const phase = String(formData.get("phase") ?? "handover") as HandoverPhase;
  const checklistRaw = String(formData.get("checklist_json") ?? "");
  let checklist: ChecklistState = emptyChecklistState();
  try {
    checklist = mergeChecklist(JSON.parse(checklistRaw || "{}"));
  } catch {
    return { error: "Checkliste ungültig." };
  }

  const num = (key: string) => {
    const raw = String(formData.get(key) ?? "").trim();
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };

  const text = (key: string) => {
    const raw = String(formData.get(key) ?? "").trim();
    return raw || null;
  };

  const patch: Record<string, unknown> = {
    checklist,
    updated_at: new Date().toISOString(),
  };

  if (phase === "handover") {
    patch.handover_inspector = text("inspector");
    patch.handover_at = text("at_iso") ?? new Date().toISOString();
    patch.handover_odometer = num("odometer");
    patch.handover_km_free_until = num("km_free_until");
    patch.handover_fuel = text("fuel");
    patch.handover_blue = text("blue");
    patch.handover_gas_bottles = num("gas_bottles");
    patch.handover_bike_rails = num("bike_rails");
    patch.handover_chairs = num("chairs");
    patch.return_due_date = text("return_due_date");
    patch.return_due_time = text("return_due_time");
  } else {
    patch.return_inspector = text("inspector");
    patch.return_at = text("at_iso") ?? new Date().toISOString();
    patch.return_odometer = num("odometer");
    patch.return_km_free_until = num("km_free_until");
    patch.return_fuel = text("fuel");
    patch.return_blue = text("blue");
    patch.return_gas_bottles = num("gas_bottles");
    patch.return_bike_rails = num("bike_rails");
    patch.return_chairs = num("chairs");
    patch.deposit_account_holder = text("deposit_account_holder");
    const ibanRaw = text("deposit_iban");
    if (ibanRaw) {
      const formatted = formatIban(ibanRaw);
      if (!isValidIban(formatted)) {
        return { error: "IBAN ungültig." };
      }
      patch.deposit_iban = formatted;
    } else {
      patch.deposit_iban = null;
    }
    patch.deposit_amount_eur = num("deposit_amount_eur");
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("handover_protocols")
    .update(patch)
    .eq("id", protocolId);

  if (error) return { error: error.message };
  revalidateProtocol(bookingId, protocolId);
  return { success: "Gespeichert.", protocolId };
}

export async function setSectionOkAction(
  protocolId: string,
  bookingId: string,
  sectionKeys: string[],
  phase: HandoverPhase,
): Promise<ProtocolActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert." };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("handover_protocols")
    .select("checklist")
    .eq("id", protocolId)
    .maybeSingle();
  if (error || !data) return { error: error?.message ?? "Nicht gefunden." };

  const checklist = mergeChecklist(data.checklist);
  for (const key of sectionKeys) {
    const row = checklist[key] ?? { handover: null, return: null };
    checklist[key] = {
      ...row,
      [phase]: "ok" as CheckValue,
    };
  }

  const { error: updateError } = await supabase
    .from("handover_protocols")
    .update({ checklist, updated_at: new Date().toISOString() })
    .eq("id", protocolId);
  if (updateError) return { error: updateError.message };

  revalidateProtocol(bookingId, protocolId);
  return { success: "Sektion auf OK gesetzt.", protocolId };
}

export async function addMarkerAction(
  formData: FormData,
): Promise<ProtocolActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert." };
  }

  const protocolId = String(formData.get("protocol_id") ?? "");
  const bookingId = String(formData.get("booking_id") ?? "");
  const vehicleId = String(formData.get("vehicle_id") ?? "");
  const phase = String(formData.get("phase") ?? "") as HandoverPhase;
  const sketchView = String(formData.get("sketch_view") ?? "") as HandoverSketchView;
  const xPct = Number(formData.get("x_pct"));
  const yPct = Number(formData.get("y_pct"));
  const note = String(formData.get("note") ?? "").trim();
  const issueTypeRaw = String(formData.get("issue_type") ?? "").trim();
  const issueType =
    issueTypeRaw &&
    ["beschaedigung", "fehlteil", "mehr_km", "service"].includes(issueTypeRaw)
      ? (issueTypeRaw as HandoverIssueType)
      : null;

  if (!protocolId || !bookingId || !vehicleId) {
    return { error: "Pflichtfelder fehlen." };
  }
  if (phase !== "handover" && phase !== "return") {
    return { error: "Ungültige Phase." };
  }
  if (sketchView !== "front_left" && sketchView !== "rear_right") {
    return { error: "Ungültige Skizzenansicht." };
  }
  if (!Number.isFinite(xPct) || !Number.isFinite(yPct)) {
    return { error: "Marker-Position ungültig." };
  }

  const supabase = createAdminClient();
  const { data: existing } = await supabase
    .from("handover_markers")
    .select("marker_no")
    .eq("protocol_id", protocolId)
    .eq("phase", phase)
    .order("marker_no", { ascending: false })
    .limit(1);
  const nextNo = (existing?.[0]?.marker_no ?? 0) + 1;

  const { data: marker, error } = await supabase
    .from("handover_markers")
    .insert({
      protocol_id: protocolId,
      phase,
      marker_no: nextNo,
      sketch_view: sketchView,
      x_pct: xPct,
      y_pct: yPct,
      note,
      issue_type: phase === "return" ? issueType : null,
      is_readonly: false,
    })
    .select("*")
    .single();

  if (error || !marker) return { error: error?.message ?? "Marker fehlgeschlagen." };

  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  const photoUrls: string[] = [];
  for (const file of files) {
    const uploaded = await uploadCarwoAsset(file, "protocol");
    if ("error" in uploaded) return { error: uploaded.error };
    photoUrls.push(uploaded.url);
    await supabase.from("handover_marker_photos").insert({
      marker_id: marker.id,
      photo_url: uploaded.url,
    });
  }

  // damage_reports.photo_url ist NOT NULL — nur mit Foto spiegeln
  if (photoUrls[0]) {
    const kind = phase === "handover" ? "vorschaden" : "ruecknahme";
    const { data: report, error: reportError } = await supabase
      .from("damage_reports")
      .insert({
        booking_id: bookingId,
        vehicle_id: vehicleId,
        kind,
        note:
          note ||
          (phase === "handover"
            ? `Vorschaden Marker ${nextNo}`
            : `Rücknahme Marker ${nextNo}`),
        photo_url: photoUrls[0],
        status: "neu",
      })
      .select("id")
      .single();

    if (!reportError && report) {
      await supabase
        .from("handover_markers")
        .update({ damage_report_id: report.id })
        .eq("id", marker.id);
    }
  }

  revalidateProtocol(bookingId, protocolId);
  return {
    success: "Schadenmarker gespeichert.",
    protocolId,
    markerId: String(marker.id),
  };
}

export async function signProtocolPhaseAction(
  formData: FormData,
): Promise<ProtocolActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert." };
  }

  const protocolId = String(formData.get("protocol_id") ?? "");
  const bookingId = String(formData.get("booking_id") ?? "");
  const phase = String(formData.get("phase") ?? "") as HandoverPhase;
  const signature = formData.get("signature");
  if (!protocolId || !bookingId) return { error: "Protokoll fehlt." };
  if (!(signature instanceof File) || signature.size === 0) {
    return { error: "Unterschrift fehlt." };
  }

  const uploaded = await uploadCarwoAsset(signature, "signatures");
  if ("error" in uploaded) return { error: uploaded.error };

  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const patch: Record<string, unknown> = {
    updated_at: now,
  };

  if (phase === "handover") {
    patch.handover_signature_url = uploaded.url;
    patch.handover_signed_at = now;
    patch.status = "handover_signed";

    // Vorschäden in Rücknahme-Phase als readonly Marker spiegeln
    const { data: handoverMarkers } = await supabase
      .from("handover_markers")
      .select("*")
      .eq("protocol_id", protocolId)
      .eq("phase", "handover")
      .order("marker_no", { ascending: true });

    const { data: existingReturn } = await supabase
      .from("handover_markers")
      .select("id, source_marker_id")
      .eq("protocol_id", protocolId)
      .eq("phase", "return");
    const already = new Set(
      (existingReturn ?? [])
        .map((m) => m.source_marker_id as string | null)
        .filter(Boolean),
    );

    let returnNo = (existingReturn ?? []).length;

    for (const source of handoverMarkers ?? []) {
      if (already.has(String(source.id))) continue;
      returnNo += 1;
      const { data: cloned } = await supabase
        .from("handover_markers")
        .insert({
          protocol_id: protocolId,
          phase: "return",
          marker_no: returnNo,
          sketch_view: source.sketch_view,
          x_pct: source.x_pct,
          y_pct: source.y_pct,
          note: source.note,
          issue_type: null,
          is_readonly: true,
          source_marker_id: source.id,
          damage_report_id: source.damage_report_id,
        })
        .select("id")
        .single();

      if (cloned) {
        const { data: photos } = await supabase
          .from("handover_marker_photos")
          .select("photo_url")
          .eq("marker_id", source.id);
        for (const photo of photos ?? []) {
          await supabase.from("handover_marker_photos").insert({
            marker_id: cloned.id,
            photo_url: photo.photo_url,
          });
        }
      }
    }
  } else {
    patch.return_signature_url = uploaded.url;
    patch.return_signed_at = now;
    patch.status = "completed";

    await supabase
      .from("bookings")
      .update({ returned_at: now })
      .eq("id", bookingId)
      .is("returned_at", null);
  }

  const { error } = await supabase
    .from("handover_protocols")
    .update(patch)
    .eq("id", protocolId);
  if (error) return { error: error.message };

  revalidateProtocol(bookingId, protocolId);
  return {
    success:
      phase === "handover"
        ? "Übergabe unterschrieben."
        : "Rücknahme abgeschlossen.",
    protocolId,
  };
}

export async function updateDepositStatusAction(
  formData: FormData,
): Promise<ProtocolActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert." };
  }

  const protocolId = String(formData.get("protocol_id") ?? "");
  const bookingId = String(formData.get("booking_id") ?? "");
  const status = String(formData.get("deposit_status") ?? "");
  const refundedAt = String(formData.get("deposit_refunded_at") ?? "").trim();
  if (!protocolId || !bookingId) return { error: "Protokoll fehlt." };
  if (status !== "offen" && status !== "zurueckueberwiesen") {
    return { error: "Ungültiger Kautionsstatus." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("handover_protocols")
    .update({
      deposit_status: status,
      deposit_refunded_at:
        status === "zurueckueberwiesen" ? refundedAt || null : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", protocolId);
  if (error) return { error: error.message };

  revalidateProtocol(bookingId, protocolId);
  return { success: "Kautionsstatus gespeichert.", protocolId };
}
