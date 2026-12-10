import { mergeChecklist } from "@/lib/handover/checklist";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  HandoverMarker,
  HandoverMarkerPhoto,
  HandoverProtocol,
  HandoverProtocolBundle,
} from "@/types/handover";
import { connection } from "next/server";

function mapProtocol(row: Record<string, unknown>): HandoverProtocol {
  return {
    id: String(row.id),
    booking_id: String(row.booking_id),
    vehicle_id: String(row.vehicle_id),
    status: row.status as HandoverProtocol["status"],
    checklist: mergeChecklist(row.checklist),
    handover_at: (row.handover_at as string | null) ?? null,
    return_at: (row.return_at as string | null) ?? null,
    handover_inspector: (row.handover_inspector as string | null) ?? null,
    return_inspector: (row.return_inspector as string | null) ?? null,
    handover_odometer: (row.handover_odometer as number | null) ?? null,
    return_odometer: (row.return_odometer as number | null) ?? null,
    handover_km_free_until:
      (row.handover_km_free_until as number | null) ?? null,
    return_km_free_until: (row.return_km_free_until as number | null) ?? null,
    handover_fuel: (row.handover_fuel as string | null) ?? null,
    return_fuel: (row.return_fuel as string | null) ?? null,
    handover_blue: (row.handover_blue as string | null) ?? null,
    return_blue: (row.return_blue as string | null) ?? null,
    handover_gas_bottles: (row.handover_gas_bottles as number | null) ?? null,
    return_gas_bottles: (row.return_gas_bottles as number | null) ?? null,
    handover_bike_rails: (row.handover_bike_rails as number | null) ?? null,
    return_bike_rails: (row.return_bike_rails as number | null) ?? null,
    handover_chairs: (row.handover_chairs as number | null) ?? null,
    return_chairs: (row.return_chairs as number | null) ?? null,
    return_due_date: (row.return_due_date as string | null) ?? null,
    return_due_time: (row.return_due_time as string | null) ?? null,
    deposit_account_holder:
      (row.deposit_account_holder as string | null) ?? null,
    deposit_iban: (row.deposit_iban as string | null) ?? null,
    deposit_amount_eur:
      row.deposit_amount_eur == null
        ? null
        : Number(row.deposit_amount_eur),
    deposit_status: (row.deposit_status as HandoverProtocol["deposit_status"]) ??
      "offen",
    deposit_refunded_at: (row.deposit_refunded_at as string | null) ?? null,
    handover_signature_url:
      (row.handover_signature_url as string | null) ?? null,
    return_signature_url: (row.return_signature_url as string | null) ?? null,
    handover_signed_at: (row.handover_signed_at as string | null) ?? null,
    return_signed_at: (row.return_signed_at as string | null) ?? null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

async function loadMarkers(
  protocolId: string,
): Promise<HandoverMarker[]> {
  const supabase = createAdminClient();
  const { data: markers, error } = await supabase
    .from("handover_markers")
    .select("*")
    .eq("protocol_id", protocolId)
    .order("marker_no", { ascending: true });

  if (error || !markers) {
    if (error) console.error("loadMarkers", error.message);
    return [];
  }

  const ids = markers.map((m) => m.id as string);
  const photosByMarker = new Map<string, HandoverMarkerPhoto[]>();
  if (ids.length > 0) {
    const { data: photos, error: photoError } = await supabase
      .from("handover_marker_photos")
      .select("*")
      .in("marker_id", ids)
      .order("created_at", { ascending: true });
    if (photoError) {
      console.error("loadMarkers:photos", photoError.message);
    }
    for (const photo of photos ?? []) {
      const list = photosByMarker.get(photo.marker_id as string) ?? [];
      list.push({
        id: String(photo.id),
        marker_id: String(photo.marker_id),
        photo_url: String(photo.photo_url),
        created_at: String(photo.created_at),
      });
      photosByMarker.set(photo.marker_id as string, list);
    }
  }

  return markers.map((row) => ({
    id: String(row.id),
    protocol_id: String(row.protocol_id),
    phase: row.phase as HandoverMarker["phase"],
    marker_no: Number(row.marker_no),
    sketch_view: row.sketch_view as HandoverMarker["sketch_view"],
    x_pct: Number(row.x_pct),
    y_pct: Number(row.y_pct),
    note: String(row.note ?? ""),
    issue_type: (row.issue_type as HandoverMarker["issue_type"]) ?? null,
    is_readonly: Boolean(row.is_readonly),
    source_marker_id: (row.source_marker_id as string | null) ?? null,
    damage_report_id: (row.damage_report_id as string | null) ?? null,
    created_at: String(row.created_at),
    photos: photosByMarker.get(String(row.id)) ?? [],
  }));
}

export async function getOrCreateProtocolForBooking(
  bookingId: string,
): Promise<HandoverProtocolBundle | null> {
  await connection();
  const supabase = createAdminClient();

  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select("id, vehicle_id, end_date, end_time")
    .eq("id", bookingId)
    .maybeSingle();

  if (bookingError || !booking?.vehicle_id) {
    if (bookingError) console.error("getOrCreateProtocol", bookingError.message);
    return null;
  }

  const { data: existing } = await supabase
    .from("handover_protocols")
    .select("*")
    .eq("booking_id", bookingId)
    .maybeSingle();

  let protocolRow = existing;
  if (!protocolRow) {
    const { data: created, error: createError } = await supabase
      .from("handover_protocols")
      .insert({
        booking_id: bookingId,
        vehicle_id: booking.vehicle_id,
        return_due_date: booking.end_date,
        return_due_time: booking.end_time,
        checklist: {},
      })
      .select("*")
      .single();

    if (createError?.code === "23505") {
      const { data: raced } = await supabase
        .from("handover_protocols")
        .select("*")
        .eq("booking_id", bookingId)
        .maybeSingle();
      if (!raced) {
        console.error("create protocol race", createError.message);
        return null;
      }
      protocolRow = raced;
    } else if (createError || !created) {
      console.error("create protocol", createError?.message);
      return null;
    } else {
      protocolRow = created;
    }
  }

  const protocol = mapProtocol(protocolRow as Record<string, unknown>);
  const markers = await loadMarkers(protocol.id);
  return { protocol, markers };
}

export async function getProtocolBundle(
  protocolId: string,
): Promise<HandoverProtocolBundle | null> {
  await connection();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("handover_protocols")
    .select("*")
    .eq("id", protocolId)
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("getProtocolBundle", error.message);
    return null;
  }
  const protocol = mapProtocol(data as Record<string, unknown>);
  const markers = await loadMarkers(protocol.id);
  return { protocol, markers };
}

/** Nur lesen – kein Anlegen. */
export async function getProtocolByBookingId(
  bookingId: string,
): Promise<HandoverProtocolBundle | null> {
  await connection();
  if (!bookingId) return null;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("handover_protocols")
    .select("*")
    .eq("booking_id", bookingId)
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("getProtocolByBookingId", error.message);
    return null;
  }
  const protocol = mapProtocol(data as Record<string, unknown>);
  const markers = await loadMarkers(protocol.id);
  return { protocol, markers };
}

/**
 * Mieter-Sicht: Protokoll erst nach unterzeichneter Übergabe
 * (Fahrzeug abgeholt).
 */
export async function getSignedProtocolForRenter(
  bookingId: string,
): Promise<HandoverProtocolBundle | null> {
  const bundle = await getProtocolByBookingId(bookingId);
  if (!bundle?.protocol.handover_signed_at) return null;
  return bundle;
}
