import {
  RENTER_SESSION_COOKIE,
  verifyRenterSessionToken,
} from "@/lib/auth/renter-session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getBookingStatus,
  type BookingStatus,
} from "@/lib/utils/format";
import type {
  Booking,
  Inquiry,
  Vehicle,
  Video,
  VideoScopeType,
} from "@/types/database";
import { cookies } from "next/headers";
import { connection } from "next/server";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export type RenterVideo = Video & {
  originLabel: string;
};

export type RenterDashboardData = {
  booking: Booking;
  vehicle: Vehicle;
  status: BookingStatus;
  videos: RenterVideo[];
  inquiries: Inquiry[];
};

function originLabel(scope: VideoScopeType, category: string): string {
  switch (scope) {
    case "global":
      return "Alle Fahrzeuge";
    case "category":
      return category;
    case "vehicle":
      return "Dein Fahrzeug";
    default:
      return "Video";
  }
}

function sortVideos(a: Video, b: Video): number {
  if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
  return a.created_at.localeCompare(b.created_at);
}

/**
 * Lädt Booking + Fahrzeug + 3-stufig gefilterte Videos für die Mieter-Session.
 */
export async function getRenterDashboardData(): Promise<RenterDashboardData | null> {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(RENTER_SESSION_COOKIE)?.value;
  const session = await verifyRenterSessionToken(token);
  if (!session) return null;

  if (!isSupabaseConfigured()) return null;

  const supabase = createAdminClient();

  const { data: bookingRow, error: bookingError } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", session.bookingId)
    .maybeSingle();

  if (bookingError) {
    console.error("getRenterDashboardData booking", bookingError.message);
    return null;
  }
  if (!bookingRow) return null;

  const booking = bookingRow as Booking;

  const { data: vehicleRow, error: vehicleError } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", booking.vehicle_id)
    .maybeSingle();

  if (vehicleError) {
    console.error("getRenterDashboardData vehicle", vehicleError.message);
    return null;
  }
  if (!vehicleRow) return null;

  const vehicle = vehicleRow as Vehicle;

  const [
    { data: allVideos, error: videosError },
    { data: vehicleLinks, error: linksError },
    { data: inquiryRows, error: inquiriesError },
  ] = await Promise.all([
    supabase.from("videos").select("*"),
    supabase
      .from("video_vehicles")
      .select("video_id")
      .eq("vehicle_id", vehicle.id),
    supabase
      .from("inquiries")
      .select("*")
      .eq("booking_id", booking.id)
      .order("created_at", { ascending: false }),
  ]);

  if (videosError) {
    console.error("getRenterDashboardData videos", videosError.message);
  }
  if (linksError) {
    console.error("getRenterDashboardData video_vehicles", linksError.message);
  }
  if (inquiriesError) {
    console.error("getRenterDashboardData inquiries", inquiriesError.message);
  }

  const linkedVideoIds = new Set(
    (vehicleLinks ?? []).map((row) => String((row as { video_id: string }).video_id)),
  );

  const byId = new Map<string, Video>();
  for (const raw of allVideos ?? []) {
    const video = raw as Video;
    if (video.scope_type === "global") {
      byId.set(video.id, video);
      continue;
    }
    if (
      video.scope_type === "category" &&
      Array.isArray(video.target_categories) &&
      video.target_categories.includes(vehicle.category)
    ) {
      byId.set(video.id, video);
      continue;
    }
    if (video.scope_type === "vehicle" && linkedVideoIds.has(video.id)) {
      byId.set(video.id, video);
    }
  }

  const videos: RenterVideo[] = Array.from(byId.values())
    .sort(sortVideos)
    .map((video) => ({
      ...video,
      originLabel: originLabel(video.scope_type, vehicle.category),
    }));

  return {
    booking,
    vehicle,
    status: getBookingStatus(booking.start_date, booking.end_date),
    videos,
    inquiries: (inquiryRows ?? []) as Inquiry[],
  };
}
