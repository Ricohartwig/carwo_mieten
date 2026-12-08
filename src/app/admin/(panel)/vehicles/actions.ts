"use server";

import { uploadCarwoAsset } from "@/lib/admin/storage";
import { createAdminClient } from "@/lib/supabase/admin";
import { VEHICLE_CATEGORIES } from "@/types/database";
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

function parseFloorplanUrls(formData: FormData): string[] {
  const existing = formData
    .getAll("floorplan_urls_existing")
    .map((v) => String(v).trim())
    .filter(Boolean);
  const manual = String(formData.get("floorplan_urls_manual") ?? "")
    .split(/\n|,/)
    .map((v) => v.trim())
    .filter(Boolean);
  return Array.from(new Set([...existing, ...manual]));
}

async function buildVehiclePayload(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim() as VehicleCategory;

  if (!name) {
    return { error: "Modellname ist Pflicht." } as const;
  }
  if (!VEHICLE_CATEGORIES.includes(category)) {
    return { error: "Bitte eine gültige Fahrzeugkategorie wählen." } as const;
  }

  let mainImageUrl = String(formData.get("main_image_url") ?? "").trim() || null;
  const mainImageFile = formData.get("main_image_file");
  if (mainImageFile instanceof File && mainImageFile.size > 0) {
    const uploaded = await uploadCarwoAsset(mainImageFile, "vehicles");
    if ("error" in uploaded) return { error: uploaded.error } as const;
    mainImageUrl = uploaded.url;
  }

  let floorplanUrls = parseFloorplanUrls(formData);
  const floorplanFiles = formData.getAll("floorplan_files");
  for (const file of floorplanFiles) {
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadCarwoAsset(file, "floorplans");
      if ("error" in uploaded) return { error: uploaded.error } as const;
      floorplanUrls.push(uploaded.url);
    }
  }
  floorplanUrls = Array.from(new Set(floorplanUrls));

  const isForSale = formData.get("is_for_sale") === "on" || formData.get("is_for_sale") === "true";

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
    },
  } as const;
}

export async function createVehicleAction(
  _prev: VehicleActionState,
  formData: FormData,
): Promise<VehicleActionState> {
  const built = await buildVehiclePayload(formData);
  if ("error" in built) return { error: built.error };

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("vehicles")
      .insert(built.payload)
      .select("id")
      .single();

    if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

    revalidatePath("/admin");
    revalidatePath("/admin/vehicles");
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

    revalidatePath("/admin");
    revalidatePath("/admin/vehicles");
    revalidatePath(`/admin/vehicles/${id}`);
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

    revalidatePath("/admin");
    revalidatePath("/admin/vehicles");
    redirect("/admin/vehicles");
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}
