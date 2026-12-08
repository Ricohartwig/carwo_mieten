"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export type LoyaltyAdminState = {
  error?: string;
  success?: string;
};

function parseHours(value: FormDataEntryValue | null): number | null {
  const n = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n) || n < 1 || n > 720) return null;
  return n;
}

export async function updateLoyaltyOfferAction(
  id: string,
  _prev: LoyaltyAdminState,
  formData: FormData,
): Promise<LoyaltyAdminState> {
  const label = String(formData.get("label") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const bonusDescription = String(formData.get("bonus_description") ?? "").trim();
  const hours = parseHours(formData.get("hours_before_return"));
  const isActive =
    formData.get("is_active") === "on" || formData.get("is_active") === "true";
  const sortOrder = Number.parseInt(String(formData.get("sort_order") ?? "0"), 10);

  if (!label || !title || !message || !bonusDescription) {
    return { error: "Bitte alle Textfelder ausfüllen." };
  }
  if (hours == null) {
    return { error: "Stunden vor Rückgabe: 1–720." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("loyalty_offers")
      .update({
        label,
        title,
        message,
        bonus_description: bonusDescription,
        hours_before_return: hours,
        is_active: isActive,
        sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) return { error: error.message };

    revalidatePath("/admin/loyalty");
    revalidatePath("/dashboard");
    return { success: "Treue-Angebot gespeichert." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}

export async function createLoyaltyOfferAction(
  _prev: LoyaltyAdminState,
  formData: FormData,
): Promise<LoyaltyAdminState> {
  const label = String(formData.get("label") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const bonusDescription = String(formData.get("bonus_description") ?? "").trim();
  const hours = parseHours(formData.get("hours_before_return")) ?? 48;
  const isActive =
    formData.get("is_active") === "on" || formData.get("is_active") === "true";

  if (!label || !title || !message || !bonusDescription) {
    return { error: "Bitte alle Textfelder ausfüllen." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("loyalty_offers").insert({
      label,
      title,
      message,
      bonus_description: bonusDescription,
      hours_before_return: hours,
      is_active: isActive,
      sort_order: 100,
    });

    if (error) return { error: error.message };

    revalidatePath("/admin/loyalty");
    return { success: "Neues Treue-Angebot angelegt." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
