"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import {
  buildImpulseTriggerKey,
  isImpulseTimingType,
  timingNeedsOffset,
  type ImpulseTimingType,
} from "@/lib/journey/impulse-timing";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export type ImpulseActionState = {
  error?: string;
  success?: string;
};

function parseImpulseForm(formData: FormData): {
  error?: string;
  data?: {
    label: string;
    title: string;
    message: string;
    targetPath: string;
    sendHour: number;
    timingType: ImpulseTimingType;
    timingOffsetDays: number;
    isActive: boolean;
    sendPush: boolean;
    sendEmail: boolean;
  };
} {
  const label = String(formData.get("label") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const targetPath =
    String(formData.get("target_path") ?? "").trim() || "/dashboard";
  const sendHourRaw = String(formData.get("send_hour") ?? "").trim();
  const sendHour = Number.parseInt(sendHourRaw, 10);
  const timingTypeRaw = String(formData.get("timing_type") ?? "").trim();
  const offsetRaw = String(formData.get("timing_offset_days") ?? "0").trim();
  const timingOffsetDays = Number.parseInt(offsetRaw, 10);
  const isActive = formData.get("is_active") === "on";
  const sendPush = formData.get("send_push") === "on";
  const sendEmail = formData.get("send_email") === "on";

  if (!label) return { error: "Label ist Pflicht." };
  if (!title) return { error: "Titel / E-Mail-Betreff ist Pflicht." };
  if (!message) return { error: "Nachrichtentext ist Pflicht." };
  if (!Number.isInteger(sendHour) || sendHour < 0 || sendHour > 23) {
    return { error: "Versand-Uhrzeit muss zwischen 0 und 23 liegen." };
  }
  if (!isImpulseTimingType(timingTypeRaw)) {
    return { error: "Bitte einen gültigen relativen Zeitpunkt wählen." };
  }
  if (
    !Number.isInteger(timingOffsetDays) ||
    timingOffsetDays < 0 ||
    timingOffsetDays > 365
  ) {
    return { error: "Offset muss eine ganze Zahl zwischen 0 und 365 sein." };
  }
  if (timingNeedsOffset(timingTypeRaw) && timingOffsetDays < 0) {
    return { error: "Offset-Tage sind erforderlich." };
  }

  return {
    data: {
      label,
      title,
      message,
      targetPath,
      sendHour,
      timingType: timingTypeRaw,
      timingOffsetDays: timingNeedsOffset(timingTypeRaw) ? timingOffsetDays : 0,
      isActive,
      sendPush,
      sendEmail,
    },
  };
}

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

  const parsed = parseImpulseForm(formData);
  if (parsed.error || !parsed.data) {
    return { error: parsed.error || "Ungültige Eingabe." };
  }

  const {
    label,
    title,
    message,
    targetPath,
    sendHour,
    timingType,
    timingOffsetDays,
    isActive,
    sendPush,
    sendEmail,
  } = parsed.data;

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
        timing_type: timingType,
        timing_offset_days: timingOffsetDays,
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

export async function createJourneyImpulseAction(
  _prev: ImpulseActionState,
  formData: FormData,
): Promise<ImpulseActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const parsed = parseImpulseForm(formData);
  if (parsed.error || !parsed.data) {
    return { error: parsed.error || "Ungültige Eingabe." };
  }

  const {
    label,
    title,
    message,
    targetPath,
    sendHour,
    timingType,
    timingOffsetDays,
    isActive,
    sendPush,
    sendEmail,
  } = parsed.data;

  const triggerKey = buildImpulseTriggerKey(label);

  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("journey_impulses").insert({
      trigger_key: triggerKey,
      label,
      title,
      message,
      target_path: targetPath,
      send_hour: sendHour,
      timing_type: timingType,
      timing_offset_days: timingOffsetDays,
      is_active: isActive,
      send_push: sendPush,
      send_email: sendEmail,
    });

    if (error) {
      return { error: `Anlegen fehlgeschlagen: ${error.message}` };
    }

    revalidatePath("/admin/impulses");
    return { success: "Neuer Impuls angelegt." };
  } catch (err) {
    const messageText = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: messageText };
  }
}
