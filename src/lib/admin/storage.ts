import { STORAGE_BUCKET } from "@/lib/admin/constants";
import { createAdminClient } from "@/lib/supabase/admin";

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export async function uploadCarwoAsset(
  file: File,
  folder: "vehicles" | "floorplans" | "damage" | "signatures" | "protocol",
): Promise<{ url: string } | { error: string }> {
  if (!file || file.size === 0) {
    return { error: "Keine Datei ausgewählt." };
  }

  if (!file.type.startsWith("image/")) {
    return { error: "Nur Bilddateien sind erlaubt." };
  }

  const maxBytes = 8 * 1024 * 1024;
  if (file.size > maxBytes) {
    return { error: "Datei ist zu groß (max. 8 MB)." };
  }

  try {
    const supabase = createAdminClient();
    const ext = file.name.includes(".")
      ? file.name.split(".").pop()?.toLowerCase() ?? "jpg"
      : "jpg";
    const path = `${folder}/${Date.now()}-${sanitizeFileName(
      file.name.replace(/\.[^.]+$/, ""),
    )}.${ext}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (error) {
      return { error: `Upload fehlgeschlagen: ${error.message}` };
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return { url: data.publicUrl };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    return { error: message };
  }
}
