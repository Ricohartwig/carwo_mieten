"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export type ImpulseActionState = {
  error?: string;
  success?: string;
};

export async function updateJourneyImpulseAction(
  id: string,
  _prev: ImpulseActionState,
  formData: FormData,
): Promise<ImpulseActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const label = String(formData.get("label") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const targetPath =
    String(formData.get("target_path") ?? "").trim() || "/dashboard";
  const sendHourRaw = String(formData.get("send_hour") ?? "").trim();
  const sendHour = Number.parseInt(sendHourRaw, 10);
  const isActive = formData.get("is_active") === "on";
  const sendPush = formData.get("send_push") === "on";
  const sendEmail = formData.get("send_email") === "on";

  if (!label) return { error: "Label ist Pflicht." };
  if (!title) return { error: "Titel / E-Mail-Betreff ist Pflicht." };
  if (!message) return { error: "Nachrichtentext ist Pflicht." };
  if (!Number.isInteger(sendHour) || sendHour < 0 || sendHour > 23) {
    return { error: "Versand-Uhrzeit muss zwischen 0 und 23 liegen." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("journey_impulses")
      .update({
        label,
        title,
        message,
        target_path: targetPath,
        send_hour: sendHour,
        is_active: isActive,
        send_push: sendPush,
        send_email: sendEmail,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      return { error: `Speichern fehlgeschlagen: ${error.message}` };
    }

    revalidatePath("/admin/impulses");
    return { success: "Impuls gespeichert." };
  } catch (err) {
    const messageText = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: messageText };
  }
}
