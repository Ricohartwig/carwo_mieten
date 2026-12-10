import { createAdminClient } from "@/lib/supabase/admin";
import type { DamageReport, DamageReportKind, DamageReportStatus } from "@/types/database";
import { connection } from "next/server";

export type OpenVehicleDamage = Pick<
  DamageReport,
  "id" | "note" | "kind" | "status" | "created_at" | "booking_id"
>;

/** Offene Schäden am Fahrzeug (noch nicht behoben). */
export async function listOpenVehicleDamages(
  vehicleId: string,
): Promise<OpenVehicleDamage[]> {
  await connection();
  if (!vehicleId) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("damage_reports")
    .select("id, note, kind, status, created_at, booking_id")
    .eq("vehicle_id", vehicleId)
    .neq("status", "geschlossen")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("listOpenVehicleDamages", error.message);
    return [];
  }

  return ((data ?? []) as OpenVehicleDamage[]).map((row) => ({
    id: String(row.id),
    note: String(row.note ?? ""),
    kind: row.kind as DamageReportKind,
    status: row.status as DamageReportStatus,
    created_at: String(row.created_at),
    booking_id: String(row.booking_id),
  }));
}
