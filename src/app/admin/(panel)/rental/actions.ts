"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  RENTAL_EXTRA_PRICING_TYPES,
  type RentalExtraPricingType,
  type VehicleCategory,
} from "@/types/database";
import { isVehicleCategory } from "@/lib/mietklassen";
import { revalidatePath } from "next/cache";

export type RentalAdminState = {
  error?: string;
  success?: string;
};

const PRICING_VALUES = new Set(
  RENTAL_EXTRA_PRICING_TYPES.map((item) => item.value),
);

function parsePrice(raw: FormDataEntryValue | null): number | null {
  const normalized = String(raw ?? "")
    .trim()
    .replace(",", ".");
  if (!normalized) return null;
  const value = Number.parseFloat(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100) / 100;
}

function revalidateRental() {
  revalidatePath("/admin/rental");
  revalidatePath("/admin/rental/extras");
  revalidatePath("/admin/rental/rates");
  revalidatePath("/admin/rental/settings");
}

export async function createRentalExtraAction(
  _prev: RentalAdminState,
  formData: FormData,
): Promise<RentalAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const price = parsePrice(formData.get("price"));
  const pricingType = String(
    formData.get("pricing_type") ?? "once",
  ).trim() as RentalExtraPricingType;
  const sortOrder = Number.parseInt(String(formData.get("sort_order") ?? "0"), 10);
  const isActive =
    formData.get("is_active") === "on" || formData.get("is_active") === "true";

  if (!name) return { error: "Name ist Pflicht." };
  if (price == null) return { error: "Preis muss ≥ 0 sein." };
  if (!PRICING_VALUES.has(pricingType)) {
    return { error: "Ungültige Preisart." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("rental_extras").insert({
      name,
      description: description || null,
      price,
      pricing_type: pricingType,
      is_active: isActive,
      sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
    });
    if (error) return { error: error.message };
    revalidateRental();
    return { success: "Extra angelegt." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}

export async function updateRentalExtraAction(
  id: string,
  _prev: RentalAdminState,
  formData: FormData,
): Promise<RentalAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const price = parsePrice(formData.get("price"));
  const pricingType = String(
    formData.get("pricing_type") ?? "once",
  ).trim() as RentalExtraPricingType;
  const sortOrder = Number.parseInt(String(formData.get("sort_order") ?? "0"), 10);
  const isActive =
    formData.get("is_active") === "on" || formData.get("is_active") === "true";

  if (!name) return { error: "Name ist Pflicht." };
  if (price == null) return { error: "Preis muss ≥ 0 sein." };
  if (!PRICING_VALUES.has(pricingType)) {
    return { error: "Ungültige Preisart." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("rental_extras")
      .update({
        name,
        description: description || null,
        price,
        pricing_type: pricingType,
        is_active: isActive,
        sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) return { error: error.message };
    revalidateRental();
    return { success: "Extra gespeichert." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}

export async function deleteRentalExtraAction(
  id: string,
): Promise<RentalAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("rental_extras").delete().eq("id", id);
    if (error) {
      if (error.message.toLowerCase().includes("foreign key")) {
        return {
          error:
            "Extra ist an Buchungen gebunden und kann nicht gelöscht werden. Bitte deaktivieren.",
        };
      }
      return { error: error.message };
    }
    revalidateRental();
    return { success: "Extra gelöscht." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}

export async function updateCategoryRatesAction(
  _prev: RentalAdminState,
  formData: FormData,
): Promise<RentalAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const categories = formData.getAll("category").map(String);
  const rates = formData.getAll("daily_rate").map(String);
  if (categories.length === 0 || categories.length !== rates.length) {
    return { error: "Ungültige Preis-Eingabe." };
  }

  const rows: Array<{ category: VehicleCategory; daily_rate: number | null }> =
    [];

  for (let i = 0; i < categories.length; i += 1) {
    const category = categories[i]?.trim() ?? "";
    if (!isVehicleCategory(category)) {
      return { error: `Unbekannte Mietklasse: ${category}` };
    }
    const raw = rates[i]?.trim() ?? "";
    if (!raw) {
      rows.push({ category, daily_rate: null });
      continue;
    }
    const dailyRate = parsePrice(raw);
    if (dailyRate == null) {
      return { error: `Ungültiger Tagessatz für ${category}.` };
    }
    rows.push({ category, daily_rate: dailyRate });
  }

  try {
    const supabase = createAdminClient();
    const now = new Date().toISOString();
    for (const row of rows) {
      const { error } = await supabase.from("rental_category_rates").upsert({
        category: row.category,
        daily_rate: row.daily_rate,
        updated_at: now,
      });
      if (error) return { error: error.message };
    }
    revalidateRental();
    return { success: "Tagessätze gespeichert." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}

export async function updateRentalSettingsAction(
  _prev: RentalAdminState,
  formData: FormData,
): Promise<RentalAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const keys = [
    "station_name",
    "default_pickup_time",
    "default_return_time",
    "pickup_window_start",
    "pickup_window_end",
    "return_window_start",
    "return_window_end",
    "deposit_eur",
    "down_payment_eur",
    "down_payment_due_days_after_signature",
    "balance_due_days_before_start",
    "min_rental_days",
    "booking_lead_days",
    "short_rental_contact_email",
    "contact_name",
    "contact_email",
    "payment_note",
    "embed_allowed_origins",
  ] as const;

  const timeOk = (value: string) => /^\d{2}:\d{2}$/.test(value);
  const requiredTimes = [
    ["default_pickup_time", "Standard-Abholzeit"],
    ["default_return_time", "Standard-Rückgabezeit"],
    ["pickup_window_start", "Abholfenster von"],
    ["pickup_window_end", "Abholfenster bis"],
    ["return_window_start", "Rückgabefenster von"],
    ["return_window_end", "Rückgabefenster bis"],
  ] as const;

  for (const [key, label] of requiredTimes) {
    const value = String(formData.get(key) ?? "").trim();
    if (!timeOk(value)) {
      return { error: `${label} im Format HH:MM.` };
    }
  }

  const pickupStart = String(formData.get("pickup_window_start") ?? "").trim();
  const pickupEnd = String(formData.get("pickup_window_end") ?? "").trim();
  const returnStart = String(formData.get("return_window_start") ?? "").trim();
  const returnEnd = String(formData.get("return_window_end") ?? "").trim();
  if (pickupEnd < pickupStart) {
    return { error: "Abholfenster: „bis“ darf nicht vor „von“ liegen." };
  }
  if (returnEnd < returnStart) {
    return { error: "Rückgabefenster: „bis“ darf nicht vor „von“ liegen." };
  }

  const moneyKeys = [
    ["deposit_eur", "Kaution"],
    ["down_payment_eur", "Anzahlung"],
  ] as const;
  for (const [key, label] of moneyKeys) {
    const raw = String(formData.get(key) ?? "").trim();
    if (!raw) return { error: `${label} ist Pflicht.` };
    const amount = parsePrice(raw);
    if (amount == null) return { error: `${label} muss ≥ 0 sein.` };
  }

  const dayKeys = [
    [
      "down_payment_due_days_after_signature",
      "Tage nach Unterschrift (Anzahlung)",
    ],
    ["balance_due_days_before_start", "Tage vor Mietbeginn (Restzahlung)"],
    ["booking_lead_days", "Buchungsvorlauf (Tage)"],
  ] as const;
  for (const [key, label] of dayKeys) {
    const raw = String(formData.get(key) ?? "").trim();
    const days = Number.parseInt(raw, 10);
    if (!Number.isFinite(days) || days < 0) {
      return { error: `${label}: bitte ganze Zahl ≥ 0.` };
    }
  }

  const minRentalRaw = String(formData.get("min_rental_days") ?? "").trim();
  const minRentalDays = Number.parseInt(minRentalRaw, 10);
  if (!Number.isFinite(minRentalDays) || minRentalDays < 1) {
    return { error: "Min.-Miettage: bitte ganze Zahl ≥ 1." };
  }

  const shortEmail = String(formData.get("short_rental_contact_email") ?? "")
    .trim()
    .toLowerCase();
  if (!shortEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shortEmail)) {
    return { error: "Kontakt-E-Mail für Kurzbuchungen ist ungültig." };
  }

  try {
    const supabase = createAdminClient();
    const now = new Date().toISOString();
    for (const key of keys) {
      const value = String(formData.get(key) ?? "").trim();
      const { error } = await supabase.from("rental_settings").upsert({
        key,
        value,
        updated_at: now,
      });
      if (error) return { error: error.message };
    }
    revalidateRental();
    return { success: "Einstellungen gespeichert." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
