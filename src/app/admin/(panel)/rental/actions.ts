"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  RENTAL_EXTRA_PRICING_TYPES,
  type RentalExtraPricingType,
  type RentalSeasonKey,
  type VehicleCategory,
} from "@/types/database";
import {
  defaultSeasonWindowsForYear,
  isRentalSeasonKey,
  RENTAL_SEASON_KEYS,
} from "@/lib/admin/rental-seasons";
import { isVehicleCategory, VEHICLE_CATEGORIES } from "@/lib/mietklassen";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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
  revalidatePath("/admin/rental/textvorlagen");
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

function parseSeasonYear(raw: FormDataEntryValue | null): number | null {
  const year = Number.parseInt(String(raw ?? "").trim(), 10);
  if (!Number.isFinite(year) || year < 2000 || year > 2100) return null;
  return year;
}

async function ensureSeasonYearRows(
  supabase: ReturnType<typeof createAdminClient>,
  year: number,
) {
  const now = new Date().toISOString();
  const windows = defaultSeasonWindowsForYear(year);
  for (const window of windows) {
    const { error } = await supabase.from("rental_season_windows").upsert(
      {
        year,
        season_key: window.season_key,
        start_date: window.start_date,
        end_date: window.end_date,
        sort_order: window.sort_order,
        updated_at: now,
      },
      { onConflict: "year,season_key", ignoreDuplicates: true },
    );
    if (error) throw new Error(error.message);
  }

  for (const category of VEHICLE_CATEGORIES) {
    for (const season_key of RENTAL_SEASON_KEYS) {
      const { error } = await supabase.from("rental_season_rates").upsert(
        {
          year,
          category,
          season_key,
          daily_rate: null,
          updated_at: now,
        },
        { onConflict: "year,category,season_key", ignoreDuplicates: true },
      );
      if (error) throw new Error(error.message);
    }
  }
}

export async function ensureSeasonYearAction(formData: FormData) {
  try {
    await requireAdminSession();
  } catch {
    redirect("/admin/login");
  }

  const year = parseSeasonYear(formData.get("year"));
  if (year == null) {
    redirect("/admin/rental/rates");
  }

  try {
    const supabase = createAdminClient();
    await ensureSeasonYearRows(supabase, year);
    revalidateRental();
  } catch {
    // redirect anyway; UI will show empty and allow retry via save
  }
  redirect(`/admin/rental/rates?year=${year}`);
}

export async function updateSeasonWindowsAction(
  _prev: RentalAdminState,
  formData: FormData,
): Promise<RentalAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const year = parseSeasonYear(formData.get("year"));
  if (year == null) return { error: "Ungültiges Jahr." };

  const seasonKeys = formData.getAll("season_key").map(String);
  const starts = formData.getAll("start_date").map(String);
  const ends = formData.getAll("end_date").map(String);
  if (
    seasonKeys.length !== RENTAL_SEASON_KEYS.length ||
    starts.length !== seasonKeys.length ||
    ends.length !== seasonKeys.length
  ) {
    return { error: "Ungültige Saisonfenster." };
  }

  const rows: Array<{
    season_key: RentalSeasonKey;
    start_date: string;
    end_date: string;
    sort_order: number;
  }> = [];

  for (let i = 0; i < seasonKeys.length; i += 1) {
    const key = seasonKeys[i]?.trim() ?? "";
    if (!isRentalSeasonKey(key)) {
      return { error: `Unbekannte Saison: ${key}` };
    }
    const start_date = starts[i]?.trim() ?? "";
    const end_date = ends[i]?.trim() ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start_date) || !/^\d{4}-\d{2}-\d{2}$/.test(end_date)) {
      return { error: `Ungültiges Datum für ${key}.` };
    }
    if (end_date < start_date) {
      return { error: `Ende vor Start bei ${key}.` };
    }
    rows.push({
      season_key: key,
      start_date,
      end_date,
      sort_order: i + 1,
    });
  }

  for (let i = 1; i < rows.length; i += 1) {
    if (rows[i]!.start_date <= rows[i - 1]!.end_date) {
      return {
        error: "Saisonfenster dürfen sich nicht überschneiden und müssen chronologisch sein.",
      };
    }
  }

  try {
    const supabase = createAdminClient();
    await ensureSeasonYearRows(supabase, year);
    const now = new Date().toISOString();
    for (const row of rows) {
      const { error } = await supabase.from("rental_season_windows").upsert(
        {
          year,
          season_key: row.season_key,
          start_date: row.start_date,
          end_date: row.end_date,
          sort_order: row.sort_order,
          updated_at: now,
        },
        { onConflict: "year,season_key" },
      );
      if (error) return { error: error.message };
    }
    revalidateRental();
    return { success: `Saisonfenster ${year} gespeichert.` };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}

export async function updateSeasonRatesAction(
  _prev: RentalAdminState,
  formData: FormData,
): Promise<RentalAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const year = parseSeasonYear(formData.get("year"));
  if (year == null) return { error: "Ungültiges Jahr." };

  const categories = formData.getAll("category").map(String);
  const seasonKeys = formData.getAll("season_key").map(String);
  const rates = formData.getAll("daily_rate").map(String);
  if (
    categories.length === 0 ||
    categories.length !== seasonKeys.length ||
    categories.length !== rates.length
  ) {
    return { error: "Ungültige Saisonpreis-Eingabe." };
  }

  const rows: Array<{
    category: VehicleCategory;
    season_key: RentalSeasonKey;
    daily_rate: number | null;
  }> = [];

  for (let i = 0; i < categories.length; i += 1) {
    const category = categories[i]?.trim() ?? "";
    const season_key = seasonKeys[i]?.trim() ?? "";
    if (!isVehicleCategory(category)) {
      return { error: `Unbekannte Mietklasse: ${category}` };
    }
    if (!isRentalSeasonKey(season_key)) {
      return { error: `Unbekannte Saison: ${season_key}` };
    }
    const raw = rates[i]?.trim() ?? "";
    if (!raw) {
      rows.push({ category, season_key, daily_rate: null });
      continue;
    }
    const dailyRate = parsePrice(raw);
    if (dailyRate == null) {
      return { error: `Ungültiger Tagessatz für ${category} / ${season_key}.` };
    }
    rows.push({ category, season_key, daily_rate: dailyRate });
  }

  try {
    const supabase = createAdminClient();
    await ensureSeasonYearRows(supabase, year);
    const now = new Date().toISOString();
    for (const row of rows) {
      const { error } = await supabase.from("rental_season_rates").upsert(
        {
          year,
          category: row.category,
          season_key: row.season_key,
          daily_rate: row.daily_rate,
          updated_at: now,
        },
        { onConflict: "year,category,season_key" },
      );
      if (error) return { error: error.message };
    }
    revalidateRental();
    return { success: `Saisonpreise ${year} gespeichert.` };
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
    "handover_fee_eur",
    "down_payment_eur",
    "down_payment_due_days_after_signature",
    "balance_due_days_before_start",
    "min_rental_days",
    "booking_lead_days",
    "short_rental_contact_email",
    "contact_name",
    "contact_email",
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
    ["handover_fee_eur", "Übergabepauschale"],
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

export async function updateTextTemplatesAction(
  _prev: RentalAdminState,
  formData: FormData,
): Promise<RentalAdminState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const { TEXT_TEMPLATE_KEYS } = await import("@/lib/admin/text-templates");

  try {
    const supabase = createAdminClient();
    const now = new Date().toISOString();
    for (const key of TEXT_TEMPLATE_KEYS) {
      const value = String(formData.get(key) ?? "").trim();
      const { error } = await supabase.from("rental_settings").upsert({
        key,
        value,
        updated_at: now,
      });
      if (error) return { error: error.message };
    }
    revalidateRental();
    revalidatePath("/admin/rental/textvorlagen");
    return { success: "Textvorlagen gespeichert." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
