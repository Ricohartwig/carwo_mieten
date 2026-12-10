import {
  RENTER_SESSION_COOKIE,
  verifyRenterSessionToken,
} from "@/lib/auth/renter-session";
import { createAdminClient } from "@/lib/supabase/admin";
import { mietklasseLabel } from "@/lib/mietklassen";
import { pickActiveLoyaltyOffer } from "@/lib/renter/loyalty";
import { generateReferralCode } from "@/lib/utils/referral-code";
import {
  getBookingStatus,
  type BookingStatus,
} from "@/lib/utils/format";
import { paymentSettingsFromMap } from "@/lib/admin/booking-payments";
import { rentalDayCount } from "@/lib/booking/pricing";
import {
  canRenterReportTripDamage,
  isVehicleRevealedToRenter,
  toCategoryFacingVehicle,
} from "@/lib/renter/vehicle-reveal";
import type {
  Booking,
  DamageReport,
  DamageReportMessage,
  DamageReportWithMessages,
  Inquiry,
  LoyaltyOffer,
  Referral,
  RentalExtra,
  RentalExtraPricingType,
  RentalSetting,
  ReviewFeedback,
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

/** Mieter-sichtbare Buchungsfelder – ohne interne Admin-Notizen. */
export type RenterBooking = Omit<Booking, "admin_notes">;

export type RenterBookingExtra = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  pricingType: RentalExtraPricingType | null;
};

export type RenterDashboardData = {
  booking: RenterBooking;
  vehicle: Vehicle;
  /** true ab Abholtag (Europe/Berlin): konkretes Fahrzeug freigeschaltet. */
  vehicleRevealed: boolean;
  /** Schadenmeldung nur unterwegs (nicht vor Abfahrt / nach Rücknahme). */
  canReportTripDamage: boolean;
  status: BookingStatus;
  videos: RenterVideo[];
  inquiries: Inquiry[];
  referral: Referral | null;
  loyaltyOffer: LoyaltyOffer | null;
  damageReports: DamageReportWithMessages[];
  review: ReviewFeedback | null;
  extras: RenterBookingExtra[];
  depositEur: number | null;
  depositPaid: boolean;
  /** true wenn Übergabe unterschrieben – Protokoll in Mein Camper sichtbar. */
  hasHandoverProtocol: boolean;
  /** ISO-Zeitpunkt der Übergabe-Unterschrift, falls vorhanden. */
  handoverSignedAt: string | null;
};

const RENTER_BOOKING_COLUMNS =
  "id, booking_number, customer_name, customer_email, vehicle_id, start_date, end_date, start_time, end_time, access_code, rental_price, source, booking_status, signed_at, down_payment_paid_at, balance_paid_at, deposit_paid_at, returned_at, created_at" as const;

function originLabel(scope: VideoScopeType, category: string): string {
  switch (scope) {
    case "global":
      return "Alle Fahrzeuge";
    case "category":
      return mietklasseLabel(category);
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
 * Lädt Booking + Fahrzeug + Videos + Zusatzmodule für die Mieter-Session.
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
    .select(RENTER_BOOKING_COLUMNS)
    .eq("id", session.bookingId)
    .maybeSingle();

  if (bookingError) {
    console.error("getRenterDashboardData booking", bookingError.message);
    return null;
  }
  if (!bookingRow) return null;

  // admin_notes bewusst nicht selektiert – darf nie in die Mieter-Session.
  const booking = bookingRow as RenterBooking;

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

  const assignedVehicle = vehicleRow as Vehicle;
  const vehicleRevealed = isVehicleRevealedToRenter(booking.start_date);
  const canReportTripDamage = canRenterReportTripDamage({
    startDate: booking.start_date,
    returnedAt: booking.returned_at,
  });
  const vehicle = vehicleRevealed
    ? assignedVehicle
    : toCategoryFacingVehicle(assignedVehicle);

  const [
    { data: allVideos, error: videosError },
    { data: vehicleLinks, error: linksError },
    { data: inquiryRows, error: inquiriesError },
    { data: reviewRow, error: reviewError },
    referral,
    { data: loyaltyRows, error: loyaltyError },
    { data: dismissalRows, error: dismissalError },
    { data: damageRows, error: damageError },
    { data: extraRows, error: extrasError },
    { data: settingsRows, error: settingsError },
  ] = await Promise.all([
    supabase.from("videos").select("*"),
    supabase
      .from("video_vehicles")
      .select("video_id")
      .eq("vehicle_id", assignedVehicle.id),
    supabase
      .from("inquiries")
      .select("*")
      .eq("booking_id", booking.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("reviews_feedback")
      .select("*")
      .eq("booking_id", booking.id)
      .maybeSingle(),
    ensureReferralForBooking(supabase, booking),
    supabase
      .from("loyalty_offers")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("loyalty_offer_dismissals")
      .select("offer_id")
      .eq("booking_id", booking.id),
    supabase
      .from("damage_reports")
      .select("*, damage_report_messages(*)")
      .eq("booking_id", booking.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("booking_extras")
      .select(
        "id, quantity, unit_price, rental_extras(id, name, pricing_type)",
      )
      .eq("booking_id", booking.id)
      .order("created_at", { ascending: true }),
    supabase.from("rental_settings").select("key, value"),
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
  if (reviewError) {
    console.error("getRenterDashboardData review", reviewError.message);
  }
  if (loyaltyError) {
    console.error("getRenterDashboardData loyalty", loyaltyError.message);
  }
  if (dismissalError) {
    console.error("getRenterDashboardData dismissals", dismissalError.message);
  }
  if (damageError) {
    console.error("getRenterDashboardData damage", damageError.message);
  }
  if (extrasError) {
    console.error("getRenterDashboardData extras", extrasError.message);
  }
  if (settingsError) {
    console.error("getRenterDashboardData settings", settingsError.message);
  }

  const days = rentalDayCount(booking.start_date, booking.end_date);
  const extras: RenterBookingExtra[] = (
    (extraRows ?? []) as Array<{
      id: string;
      quantity: number;
      unit_price: number;
      rental_extras:
        | Pick<RentalExtra, "id" | "name" | "pricing_type">
        | Pick<RentalExtra, "id" | "name" | "pricing_type">[]
        | null;
    }>
  ).map((row) => {
    const catalog = Array.isArray(row.rental_extras)
      ? row.rental_extras[0] ?? null
      : row.rental_extras;
    const quantity = Math.max(1, Number(row.quantity) || 1);
    const unitPrice = Number(row.unit_price) || 0;
    const pricingType = (catalog?.pricing_type ?? null) as
      | RentalExtraPricingType
      | null;
    const lineTotal =
      pricingType === "per_day"
        ? unitPrice * Math.max(days, 1) * quantity
        : unitPrice * quantity;
    return {
      id: row.id,
      name: catalog?.name?.trim() || "Zusatzleistung",
      quantity,
      unitPrice,
      lineTotal: Math.round(lineTotal * 100) / 100,
      pricingType,
    };
  });

  const settingsMap = Object.fromEntries(
    ((settingsRows ?? []) as RentalSetting[]).map((row) => [row.key, row.value]),
  );
  const paymentSettings = paymentSettingsFromMap(settingsMap);
  const depositEur =
    paymentSettings.depositEur > 0 ? paymentSettings.depositEur : null;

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
      video.target_categories.includes(assignedVehicle.category)
    ) {
      byId.set(video.id, video);
      continue;
    }
    // Fahrzeug-Videos erst nach Freischaltung am Abholtag.
    if (
      vehicleRevealed &&
      video.scope_type === "vehicle" &&
      linkedVideoIds.has(video.id)
    ) {
      byId.set(video.id, video);
    }
  }

  const videos: RenterVideo[] = Array.from(byId.values())
    .sort(sortVideos)
    .map((video) => ({
      ...video,
      originLabel: originLabel(video.scope_type, assignedVehicle.category),
    }));

  const dismissed = new Set(
    (dismissalRows ?? []).map((row) => String((row as { offer_id: string }).offer_id)),
  );
  const loyaltyOffer = pickActiveLoyaltyOffer(
    (loyaltyRows ?? []) as LoyaltyOffer[],
    booking.end_date,
    dismissed,
  );

  let hasHandoverProtocol = false;
  let handoverSignedAt: string | null = null;
  {
    const { data: protocolRow, error: protocolError } = await supabase
      .from("handover_protocols")
      .select("id, handover_signed_at")
      .eq("booking_id", booking.id)
      .maybeSingle();
    if (protocolError) {
      console.error("getRenterDashboardData protocol", protocolError.message);
    }
    handoverSignedAt =
      (protocolRow as { handover_signed_at?: string | null } | null)
        ?.handover_signed_at ?? null;
    hasHandoverProtocol = Boolean(handoverSignedAt);
  }

  return {
    booking,
    vehicle,
    vehicleRevealed,
    canReportTripDamage,
    status: getBookingStatus(
      booking.start_date,
      booking.end_date,
      undefined,
      booking.returned_at,
    ),
    videos,
    inquiries: (inquiryRows ?? []) as Inquiry[],
    referral,
    loyaltyOffer,
    damageReports: vehicleRevealed
      ? ((damageRows ?? []) as Array<
          DamageReport & { damage_report_messages?: DamageReportMessage[] | null }
        >).map((row) => {
          const messages = [...(row.damage_report_messages ?? [])].sort((a, b) =>
            a.created_at.localeCompare(b.created_at),
          );
          const { damage_report_messages: _ignored, ...report } = row;
          return { ...report, messages };
        })
      : [],
    review: (reviewRow as ReviewFeedback | null) ?? null,
    extras,
    depositEur,
    depositPaid: Boolean(booking.deposit_paid_at),
    hasHandoverProtocol,
    handoverSignedAt,
  };
}

type AdminClient = ReturnType<typeof createAdminClient>;

async function ensureReferralForBooking(
  supabase: AdminClient,
  booking: Pick<RenterBooking, "id" | "customer_name">,
): Promise<Referral | null> {
  const { data: existing, error: existingError } = await supabase
    .from("referrals")
    .select("*")
    .eq("booking_id", booking.id)
    .maybeSingle();

  if (existingError) {
    console.error("ensureReferralForBooking load", existingError.message);
    return null;
  }
  if (existing) return existing as Referral;

  const { data: codeRows, error: codesError } = await supabase
    .from("referrals")
    .select("referral_code");

  if (codesError) {
    console.error("ensureReferralForBooking codes", codesError.message);
  }

  const existingCodes = (codeRows ?? []).map(
    (row) => String((row as { referral_code: string }).referral_code),
  );
  const referralCode = generateReferralCode(booking.customer_name, existingCodes);

  const { data: inserted, error: insertError } = await supabase
    .from("referrals")
    .insert({
      booking_id: booking.id,
      referrer_name: booking.customer_name,
      referral_code: referralCode,
    })
    .select("*")
    .maybeSingle();

  if (insertError) {
    if (insertError.code === "23505") {
      const { data: raced } = await supabase
        .from("referrals")
        .select("*")
        .eq("booking_id", booking.id)
        .maybeSingle();
      if (raced) return raced as Referral;
    }
    console.error("ensureReferralForBooking insert", insertError.message);
    return null;
  }

  return (inserted as Referral | null) ?? null;
}
