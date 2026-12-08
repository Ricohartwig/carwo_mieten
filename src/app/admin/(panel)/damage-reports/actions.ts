"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import type { DamageReportStatus } from "@/types/database";
import { revalidatePath } from "next/cache";

const STATUSES: DamageReportStatus[] = ["neu", "gesehen", "ersatzteil_bestellt"];

export type DamageAdminState = {
  error?: string;
  success?: string;
};

export async function updateDamageReportStatusAction(
  id: string,
  status: string,
): Promise<DamageAdminState> {
  if (!STATUSES.includes(status as DamageReportStatus)) {
    return { error: "Ungültiger Status." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("damage_reports")
      .update({ status })
      .eq("id", id);

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/admin/damage-reports");
    return { success: "Status aktualisiert." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
