import { createAdminClient } from "@/lib/supabase/admin";
import type { Booking, Inquiry, Vehicle, Video, VideoVehicle } from "@/types/database";
import { connection } from "next/server";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

async function requireAdmin() {
  await connection();
  if (!isSupabaseConfigured()) {
    return null;
  }
  return createAdminClient();
}

export async function listVehicles(): Promise<Vehicle[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .order("internal_number", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("listVehicles", error.message);
    return [];
  }
  return (data ?? []) as Vehicle[];
}

export async function getVehicle(id: string): Promise<Vehicle | null> {
  const supabase = await requireAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("getVehicle", error.message);
    return null;
  }
  return (data as Vehicle | null) ?? null;
}

export type VideoWithVehicles = Video & {
  video_vehicles: Array<Pick<VideoVehicle, "vehicle_id"> & { vehicles?: Pick<Vehicle, "id" | "name" | "internal_number"> | null }>;
};

export async function listVideos(): Promise<VideoWithVehicles[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("videos")
    .select(
      "*, video_vehicles(vehicle_id, vehicles(id, name, internal_number))",
    )
    .order("sort_order", { ascending: true })
    .order("title", { ascending: true });

  if (error) {
    console.error("listVideos", error.message);
    return [];
  }
  return (data ?? []) as VideoWithVehicles[];
}

export async function getVideo(id: string): Promise<VideoWithVehicles | null> {
  const supabase = await requireAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("videos")
    .select(
      "*, video_vehicles(vehicle_id, vehicles(id, name, internal_number))",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("getVideo", error.message);
    return null;
  }
  return (data as VideoWithVehicles | null) ?? null;
}

export async function getAdminKpis() {
  const supabase = await requireAdmin();
  if (!supabase) {
    return {
      vehicleCount: 0,
      videoCount: 0,
      activeBookings: 0,
      openInquiries: 0,
      configured: false,
    };
  }

  const today = new Date().toISOString().slice(0, 10);

  const [vehicles, videos, bookings, inquiries] = await Promise.all([
    supabase.from("vehicles").select("id", { count: "exact", head: true }),
    supabase.from("videos").select("id", { count: "exact", head: true }),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .lte("start_date", today)
      .gte("end_date", today),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .neq("status", "erledigt"),
  ]);

  return {
    vehicleCount: vehicles.count ?? 0,
    videoCount: videos.count ?? 0,
    activeBookings: bookings.count ?? 0,
    openInquiries: inquiries.count ?? 0,
    configured: true,
  };
}

export type { Booking, Inquiry };
