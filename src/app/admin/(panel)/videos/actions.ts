"use server";

import { VEHICLE_CATEGORIES } from "@/lib/admin/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { extractYouTubeId } from "@/lib/utils/youtube";
import type { VehicleCategory, VideoScopeType } from "@/types/database";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type VideoActionState = {
  error?: string;
  success?: string;
};

function parseScopeType(value: string): VideoScopeType | null {
  if (value === "global" || value === "category" || value === "vehicle") {
    return value;
  }
  return null;
}

function parseCategories(formData: FormData): VehicleCategory[] {
  return formData
    .getAll("target_categories")
    .map((v) => String(v) as VehicleCategory)
    .filter((v) => VEHICLE_CATEGORIES.includes(v));
}

function parseVehicleIds(formData: FormData): string[] {
  return formData
    .getAll("vehicle_ids")
    .map((v) => String(v).trim())
    .filter(Boolean);
}

async function buildVideoPayload(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const topic = String(formData.get("topic") ?? "").trim();
  const youtubeUrl = String(formData.get("youtube_url") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const sortOrderRaw = String(formData.get("sort_order") ?? "0").trim();
  const sort_order = Number.parseInt(sortOrderRaw || "0", 10);
  const scope_type = parseScopeType(String(formData.get("scope_type") ?? ""));

  if (!title) return { error: "Titel ist Pflicht." } as const;
  if (!topic) return { error: "Thema ist Pflicht." } as const;
  if (!youtubeUrl) return { error: "YouTube-URL ist Pflicht." } as const;
  if (!scope_type) return { error: "Bitte eine Zuweisungsebene wählen." } as const;

  const youtube_id = extractYouTubeId(youtubeUrl);
  if (!youtube_id) {
    return { error: "Ungültige YouTube-URL oder -ID." } as const;
  }

  let target_categories: string[] = [];
  let vehicleIds: string[] = [];

  if (scope_type === "category") {
    target_categories = parseCategories(formData);
    if (target_categories.length === 0) {
      return { error: "Mindestens eine Mietklasse auswählen." } as const;
    }
  }

  if (scope_type === "vehicle") {
    vehicleIds = parseVehicleIds(formData);
    if (vehicleIds.length === 0) {
      return { error: "Mindestens ein Fahrzeug auswählen." } as const;
    }
  }

  return {
    payload: {
      title,
      description,
      topic,
      youtube_url: youtubeUrl,
      youtube_id,
      scope_type,
      target_categories,
      sort_order: Number.isFinite(sort_order) ? sort_order : 0,
    },
    vehicleIds,
  } as const;
}

async function syncVideoVehicles(videoId: string, vehicleIds: string[]) {
  const supabase = createAdminClient();
  const { error: delError } = await supabase
    .from("video_vehicles")
    .delete()
    .eq("video_id", videoId);
  if (delError) throw new Error(delError.message);

  if (vehicleIds.length === 0) return;

  const rows = vehicleIds.map((vehicle_id) => ({
    video_id: videoId,
    vehicle_id,
  }));
  const { error: insError } = await supabase.from("video_vehicles").insert(rows);
  if (insError) throw new Error(insError.message);
}

export async function createVideoAction(
  _prev: VideoActionState,
  formData: FormData,
): Promise<VideoActionState> {
  const built = await buildVideoPayload(formData);
  if ("error" in built) return { error: built.error };

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("videos")
      .insert(built.payload)
      .select("id")
      .single();

    if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

    if (built.payload.scope_type === "vehicle") {
      await syncVideoVehicles(data.id, built.vehicleIds);
    } else {
      await syncVideoVehicles(data.id, []);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/videos");
    redirect(`/admin/videos/${data.id}`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function updateVideoAction(
  id: string,
  _prev: VideoActionState,
  formData: FormData,
): Promise<VideoActionState> {
  const built = await buildVideoPayload(formData);
  if ("error" in built) return { error: built.error };

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("videos")
      .update(built.payload)
      .eq("id", id);

    if (error) return { error: `Aktualisieren fehlgeschlagen: ${error.message}` };

    if (built.payload.scope_type === "vehicle") {
      await syncVideoVehicles(id, built.vehicleIds);
    } else {
      await syncVideoVehicles(id, []);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/videos");
    revalidatePath(`/admin/videos/${id}`);
    return { success: "Video erfolgreich gespeichert." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}

export async function deleteVideoAction(id: string): Promise<VideoActionState> {
  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (error) return { error: `Löschen fehlgeschlagen: ${error.message}` };

    revalidatePath("/admin");
    revalidatePath("/admin/videos");
    redirect("/admin/videos");
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}
