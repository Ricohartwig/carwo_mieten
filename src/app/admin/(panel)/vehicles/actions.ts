"use server";

import { uploadCarwoAsset } from "@/lib/admin/storage";
import { createAdminClient } from "@/lib/supabase/admin";
import { VEHICLE_CATEGORIES } from "@/lib/mietklassen";
import type { VehicleCategory } from "@/types/database";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type VehicleActionState = {
  error?: string;
  success?: string;
};

function parseOptionalInt(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
}

function parseOptionalNumber(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim().replace(",", ".");
  if (!raw) return null;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : null;
}

function parseEquipment(formData: FormData): string[] {
  const fromMulti = formData
    .getAll("equipment_highlights")
    .map((v) => String(v).trim())
    .filter(Boolean);
  const custom = String(formData.get("equipment_custom") ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  return Array.from(new Set([...fromMulti, ...custom]));
}

function parseExistingFloorplans(formData: FormData): string[] {
  return formData
    .getAll("floorplan_urls_existing")
    .map((v) => String(v).trim())
    .filter(Boolean);
}

/** Nur lokale Pfade (/…) oder eigene Storage-URLs – keine fremden http(s)-Links. */
function isAllowedAssetUrl(url: string): boolean {
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    return (
      parsed.hostname.endsWith(".supabase.co") ||
      parsed.pathname.includes("/storage/v1/object/public/carwo-assets/")
    );
  } catch {
    return false;
  }
}

async function buildVehiclePayload(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim() as VehicleCategory;

  if (!name) {
    return { error: "Modellname ist Pflicht." } as const;
  }
  if (!VEHICLE_CATEGORIES.includes(category)) {
    return { error: "Bitte eine gültige Mietklasse wählen." } as const;
  }

  const clearMainImage = formData.get("clear_main_image") === "true";
  let mainImageUrl = clearMainImage
    ? null
    : String(formData.get("main_image_url") ?? "").trim() || null;

  if (mainImageUrl && !isAllowedAssetUrl(mainImageUrl)) {
    return {
      error:
        "Hauptbild nur per Upload oder bestehendem lokalen/Storage-Pfad – keine externen Links.",
    } as const;
  }

  const mainImageFile = formData.get("main_image_file");
  if (mainImageFile instanceof File && mainImageFile.size > 0) {
    const uploaded = await uploadCarwoAsset(mainImageFile, "vehicles");
    if ("error" in uploaded) return { error: uploaded.error } as const;
    mainImageUrl = uploaded.url;
  }

  let floorplanUrls = parseExistingFloorplans(formData).filter(isAllowedAssetUrl);
  const floorplanFiles = formData.getAll("floorplan_files");
  for (const file of floorplanFiles) {
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadCarwoAsset(file, "floorplans");
      if ("error" in uploaded) return { error: uploaded.error } as const;
      floorplanUrls.push(uploaded.url);
    }
  }
  floorplanUrls = Array.from(new Set(floorplanUrls));

  const sortOrderRaw = String(formData.get("sort_order") ?? "").trim();
  const sortOrderParsed = Number.parseInt(sortOrderRaw || "0", 10);
  const sort_order = Number.isFinite(sortOrderParsed) ? sortOrderParsed : 0;

  const isForSale =
    formData.get("is_for_sale") === "on" || formData.get("is_for_sale") === "true";

  return {
    payload: {
      name,
      internal_number: String(formData.get("internal_number") ?? "").trim() || null,
      license_plate: String(formData.get("license_plate") ?? "").trim() || null,
      category,
      description: String(formData.get("description") ?? "").trim() || null,
      length_cm: parseOptionalInt(formData.get("length_cm")),
      width_cm: parseOptionalInt(formData.get("width_cm")),
      height_cm: parseOptionalInt(formData.get("height_cm")),
      max_weight_kg: parseOptionalInt(formData.get("max_weight_kg")),
      payload_kg: parseOptionalInt(formData.get("payload_kg")),
      sleeping_places: parseOptionalInt(formData.get("sleeping_places")),
      seats_with_belt: parseOptionalInt(formData.get("seats_with_belt")),
      fresh_water_l: parseOptionalInt(formData.get("fresh_water_l")),
      waste_water_l: parseOptionalInt(formData.get("waste_water_l")),
      heating_type: String(formData.get("heating_type") ?? "").trim() || null,
      transmission: String(formData.get("transmission") ?? "").trim() || null,
      required_license:
        String(formData.get("required_license") ?? "").trim() || null,
      equipment_highlights: parseEquipment(formData),
      main_image_url: mainImageUrl,
      floorplan_urls: floorplanUrls,
      is_for_sale: isForSale,
      sale_price: isForSale ? parseOptionalNumber(formData.get("sale_price")) : null,
      sale_note: String(formData.get("sale_note") ?? "").trim() || null,
      cashback_percentage: isForSale
        ? (parseOptionalInt(formData.get("cashback_percentage")) ?? 50)
        : 50,
      max_cashback_amount: isForSale
        ? parseOptionalNumber(formData.get("max_cashback_amount"))
        : null,
      fuel_type: String(formData.get("fuel_type") ?? "").trim() || null,
      fuel_cap_side: (() => {
        const raw = String(formData.get("fuel_cap_side") ?? "").trim();
        return raw === "links" || raw === "rechts" ? raw : null;
      })(),
      tire_pressure_front_bar: parseOptionalNumber(
        formData.get("tire_pressure_front_bar"),
      ),
      tire_pressure_rear_bar: parseOptionalNumber(
        formData.get("tire_pressure_rear_bar"),
      ),
      tuev_at: String(formData.get("tuev_at") ?? "").trim() || null,
      gaspruefung_at:
        String(formData.get("gaspruefung_at") ?? "").trim() || null,
      dichtheit_at: String(formData.get("dichtheit_at") ?? "").trim() || null,
      durchsicht_at:
        String(formData.get("durchsicht_at") ?? "").trim() || null,
      sort_order,
    },
  } as const;
}

function revalidateVehiclePaths(id?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/vehicles");
  revalidatePath("/admin/werkstatt");
  revalidatePath("/admin/bookings/new");
  if (id) revalidatePath(`/admin/vehicles/${id}`);
}

export async function createVehicleAction(
  _prev: VehicleActionState,
  formData: FormData,
): Promise<VehicleActionState> {
  const built = await buildVehiclePayload(formData);
  if ("error" in built) return { error: built.error };

  try {
    const supabase = createAdminClient();
    const payload = { ...built.payload };

    if (!String(formData.get("sort_order") ?? "").trim()) {
      const { data: last } = await supabase
        .from("vehicles")
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      payload.sort_order =
        typeof last?.sort_order === "number" ? last.sort_order + 10 : 0;
    }

    const { data, error } = await supabase
      .from("vehicles")
      .insert(payload)
      .select("id")
      .single();

    if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

    revalidateVehiclePaths(data.id);
    redirect(`/admin/vehicles/${data.id}`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function updateVehicleAction(
  id: string,
  _prev: VehicleActionState,
  formData: FormData,
): Promise<VehicleActionState> {
  const built = await buildVehiclePayload(formData);
  if ("error" in built) return { error: built.error };

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("vehicles")
      .update(built.payload)
      .eq("id", id);

    if (error) return { error: `Aktualisieren fehlgeschlagen: ${error.message}` };

    revalidateVehiclePaths(id);
    return { success: "Fahrzeug erfolgreich gespeichert." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function deleteVehicleAction(id: string): Promise<VehicleActionState> {
  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("vehicles").delete().eq("id", id);
    if (error) return { error: `Löschen fehlgeschlagen: ${error.message}` };

    revalidateVehiclePaths();
    redirect("/admin/vehicles");
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function completeVehicleInspectionAction(
  vehicleId: string,
  kind: "tuev" | "gaspruefung" | "dichtheit" | "durchsicht",
  doneOn?: string,
): Promise<VehicleActionState> {
  const fieldMap = {
    tuev: "tuev_at",
    gaspruefung: "gaspruefung_at",
    dichtheit: "dichtheit_at",
    durchsicht: "durchsicht_at",
  } as const;
  const field = fieldMap[kind];
  if (!field) return { error: "Unbekannte Prüfung." };

  const date =
    doneOn?.trim() ||
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Berlin",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("vehicles")
      .update({ [field]: date })
      .eq("id", vehicleId);
    if (error) {
      return { error: `Prüfung speichern fehlgeschlagen: ${error.message}` };
    }
    revalidateVehiclePaths(vehicleId);
    return { success: `Prüfung auf ${date} gesetzt.` };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function moveVehicleAction(
  id: string,
  direction: "up" | "down",
): Promise<VehicleActionState> {
  try {
    const supabase = createAdminClient();
    const { data: vehicles, error } = await supabase
      .from("vehicles")
      .select("id, sort_order, name")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error) return { error: `Sortierung fehlgeschlagen: ${error.message}` };
    if (!vehicles?.length) return { error: "Keine Fahrzeuge gefunden." };

    const index = vehicles.findIndex((v) => v.id === id);
    if (index < 0) return { error: "Fahrzeug nicht gefunden." };

    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= vehicles.length) {
      return {};
    }

    const current = vehicles[index];
    const neighbor = vehicles[swapIndex];
    const currentOrder = current.sort_order ?? index * 10;
    const neighborOrder = neighbor.sort_order ?? swapIndex * 10;

    // Bei gleichem sort_order Positionen über eindeutige Werte tauschen
    const nextCurrent = neighborOrder === currentOrder ? swapIndex * 10 : neighborOrder;
    const nextNeighbor = neighborOrder === currentOrder ? index * 10 : currentOrder;

    const { error: errA } = await supabase
      .from("vehicles")
      .update({ sort_order: nextCurrent })
      .eq("id", current.id);
    if (errA) return { error: `Sortierung fehlgeschlagen: ${errA.message}` };

    const { error: errB } = await supabase
      .from("vehicles")
      .update({ sort_order: nextNeighbor })
      .eq("id", neighbor.id);
    if (errB) return { error: `Sortierung fehlgeschlagen: ${errB.message}` };

    revalidateVehiclePaths(id);
    return { success: "Reihenfolge aktualisiert." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}
