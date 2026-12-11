import { createAdminClient } from "@/lib/supabase/admin";
import {
  berlinTodayIsoDate,
  getBookingStatus,
  type BookingStatus,
} from "@/lib/utils/format";
import type {
  Booking,
  Customer,
  DamageReport,
  DamageReportMessage,
  ImpulseLog,
  Inquiry,
  JourneyImpulse,
  LoyaltyOffer,
  Referral,
  BookingExtra,
  RentalCategoryRate,
  RentalExtra,
  RentalSeasonRate,
  RentalSeasonWindow,
  RentalSetting,
  ReviewFeedback,
  Vehicle,
  Video,
  VideoVehicle,
  Voucher,
  VoucherStatus,
} from "@/types/database";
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

export type BookingWithVehicle = Booking & {
  vehicles: Pick<
    Vehicle,
    | "id"
    | "name"
    | "internal_number"
    | "license_plate"
    | "category"
    | "length_cm"
    | "width_cm"
    | "height_cm"
    | "sleeping_places"
    | "main_image_url"
  > | null;
};

export type BookingListItem = BookingWithVehicle & {
  status: BookingStatus;
};

export async function listVehicles(): Promise<Vehicle[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .order("sort_order", { ascending: true })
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

const BOOKING_LIST_SELECT =
  "id, booking_number, customer_id, customer_name, customer_email, customer_phone, vehicle_id, start_date, end_date, start_time, end_time, access_code, admin_notes, rental_price, source, booking_status, signed_at, down_payment_paid_at, balance_paid_at, deposit_paid_at, returned_at, created_at, vehicles(id, name, internal_number, license_plate, category)";

export async function listBookings(): Promise<BookingListItem[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_LIST_SELECT)
    .order("start_date", { ascending: false })
    .order("booking_number", { ascending: false });

  if (error) {
    console.error("listBookings", error.message);
    return [];
  }

  const today = berlinTodayIsoDate();
  return ((data ?? []) as unknown as BookingWithVehicle[]).map((booking) => ({
    ...booking,
    status: getBookingStatus(
      booking.start_date,
      booking.end_date,
      today,
      booking.returned_at,
    ),
  }));
}

export async function getBooking(id: string): Promise<BookingWithVehicle | null> {
  const supabase = await requireAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "*, vehicles(id, name, internal_number, license_plate, category, length_cm, width_cm, height_cm, sleeping_places, main_image_url)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("getBooking", error.message);
    return null;
  }
  return (data as BookingWithVehicle | null) ?? null;
}

/** Nächster Vorschlag im Format JJJJ-0001 basierend auf bestehenden Nummern. */
export async function suggestNextBookingNumber(year?: number): Promise<string> {
  const {
    bookingYearNow,
    formatSequentialBookingNumber,
    nextSequentialBookingNumber,
  } = await import("@/lib/booking/booking-number");
  const supabase = await requireAdmin();
  const resolvedYear = year ?? bookingYearNow();
  if (!supabase) return formatSequentialBookingNumber(resolvedYear, 1);

  const { data, error } = await supabase
    .from("bookings")
    .select("booking_number")
    .or(
      `booking_number.like.${resolvedYear}-%,booking_number.ilike.CW-${resolvedYear}-%`,
    );

  if (error) {
    console.error("suggestNextBookingNumber", error.message);
    return formatSequentialBookingNumber(resolvedYear, 1);
  }

  return nextSequentialBookingNumber(
    (data ?? []).map(
      (row) => (row as { booking_number?: string }).booking_number,
    ),
    resolvedYear,
  );
}

export async function getAdminKpis() {
  const supabase = await requireAdmin();
  if (!supabase) {
    return {
      vehicleCount: 0,
      videoCount: 0,
      activeBookings: 0,
      plannedHandovers: 0,
      handoversToday: 0,
      handoversUpcoming: 0,
      openInquiries: 0,
      newInquiries: 0,
      configured: false,
    };
  }

  const today = berlinTodayIsoDate();

  const [
    vehicles,
    videos,
    active,
    handoversToday,
    handoversUpcoming,
    inquiries,
    newInquiries,
  ] = await Promise.all([
    supabase.from("vehicles").select("id", { count: "exact", head: true }),
    supabase.from("videos").select("id", { count: "exact", head: true }),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .lte("start_date", today)
      .gte("end_date", today)
      .neq("booking_status", "storniert")
      .is("returned_at", null),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("start_date", today)
      .neq("booking_status", "storniert"),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .gt("start_date", today)
      .neq("booking_status", "storniert"),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .neq("status", "erledigt"),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "neu"),
  ]);

  const upcoming = handoversUpcoming.count ?? 0;

  return {
    vehicleCount: vehicles.count ?? 0,
    videoCount: videos.count ?? 0,
    activeBookings: active.count ?? 0,
    handoversToday: handoversToday.count ?? 0,
    handoversUpcoming: upcoming,
    plannedHandovers: upcoming,
    openInquiries: inquiries.count ?? 0,
    newInquiries: newInquiries.count ?? 0,
    configured: true,
  };
}

export type InquiryWithRelations = Inquiry & {
  bookings: Pick<
    Booking,
    "id" | "booking_number" | "customer_name" | "start_date" | "end_date"
  > | null;
  vehicles: Pick<
    Vehicle,
    "id" | "name" | "internal_number" | "license_plate" | "category"
  > | null;
};

export async function listInquiries(): Promise<InquiryWithRelations[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("inquiries")
    .select(
      "*, bookings(id, booking_number, customer_name, start_date, end_date), vehicles(id, name, internal_number, license_plate, category)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("listInquiries", error.message);
    return [];
  }
  return (data ?? []) as InquiryWithRelations[];
}

export async function countNewInquiries(): Promise<number> {
  const supabase = await requireAdmin();
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("status", "neu");

  if (error) {
    console.error("countNewInquiries", error.message);
    return 0;
  }
  return count ?? 0;
}

export type ReviewFeedbackWithRelations = ReviewFeedback & {
  bookings: Pick<
    Booking,
    "id" | "booking_number" | "customer_name" | "start_date" | "end_date"
  > | null;
  vehicles: Pick<
    Vehicle,
    "id" | "name" | "internal_number" | "license_plate" | "category"
  > | null;
};

export type ReviewFeedbackStats = {
  averageRating: number | null;
  googleRedirectCount: number;
  internalFeedbackCount: number;
  newInternalCount: number;
};

export async function listReviewsFeedback(): Promise<
  ReviewFeedbackWithRelations[]
> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("reviews_feedback")
    .select(
      "*, bookings(id, booking_number, customer_name, start_date, end_date), vehicles(id, name, internal_number, license_plate, category)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("listReviewsFeedback", error.message);
    return [];
  }
  return (data ?? []) as ReviewFeedbackWithRelations[];
}

export async function getReviewFeedbackStats(): Promise<ReviewFeedbackStats> {
  const rows = await listReviewsFeedback();
  if (rows.length === 0) {
    return {
      averageRating: null,
      googleRedirectCount: 0,
      internalFeedbackCount: 0,
      newInternalCount: 0,
    };
  }

  const sum = rows.reduce((acc, row) => acc + row.rating, 0);
  const googleRedirectCount = rows.filter((row) => row.redirected_to_google).length;
  const internalFeedbackCount = rows.filter((row) => row.rating < 5).length;
  const newInternalCount = rows.filter(
    (row) => row.rating < 5 && row.status === "neu",
  ).length;

  return {
    averageRating: sum / rows.length,
    googleRedirectCount,
    internalFeedbackCount,
    newInternalCount,
  };
}

export async function countNewInternalFeedback(): Promise<number> {
  const supabase = await requireAdmin();
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from("reviews_feedback")
    .select("id", { count: "exact", head: true })
    .eq("status", "neu")
    .lt("rating", 5);

  if (error) {
    console.error("countNewInternalFeedback", error.message);
    return 0;
  }
  return count ?? 0;
}

export type ReferralWithBooking = Referral & {
  bookings: Pick<
    Booking,
    "id" | "booking_number" | "customer_name" | "start_date" | "end_date"
  > | null;
};

export async function listReferrals(): Promise<ReferralWithBooking[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("referrals")
    .select(
      "*, bookings(id, booking_number, customer_name, start_date, end_date)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("listReferrals", error.message);
    return [];
  }
  return (data ?? []) as ReferralWithBooking[];
}

export type VoucherWithRelations = Voucher & {
  customers: Pick<Customer, "id" | "name" | "email" | "phone"> | null;
  bookings: Pick<
    Booking,
    "id" | "booking_number" | "customer_name" | "start_date" | "end_date"
  > | null;
  referrals: Pick<
    Referral,
    "id" | "referral_code" | "referrer_name" | "referrer_reward_text"
  > | null;
};

export type VoucherStats = {
  total: number;
  issued: number;
  draft: number;
  redeemed: number;
  voided: number;
  openValueEur: number;
  redeemedValueEur: number;
};

export async function listVouchers(): Promise<VoucherWithRelations[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("vouchers")
    .select(
      "*, customers(id, name, email, phone), bookings(id, booking_number, customer_name, start_date, end_date), referrals(id, referral_code, referrer_name, referrer_reward_text)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("listVouchers", error.message);
    return [];
  }
  return (data ?? []) as VoucherWithRelations[];
}

export async function getVoucher(
  id: string,
): Promise<VoucherWithRelations | null> {
  const supabase = await requireAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("vouchers")
    .select(
      "*, customers(id, name, email, phone), bookings(id, booking_number, customer_name, start_date, end_date), referrals(id, referral_code, referrer_name, referrer_reward_text)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("getVoucher", error.message);
    return null;
  }
  return (data as VoucherWithRelations | null) ?? null;
}

export function summarizeVouchers(
  vouchers: Pick<Voucher, "status" | "amount_eur">[],
): VoucherStats {
  const stats: VoucherStats = {
    total: vouchers.length,
    issued: 0,
    draft: 0,
    redeemed: 0,
    voided: 0,
    openValueEur: 0,
    redeemedValueEur: 0,
  };

  for (const voucher of vouchers) {
    const amount = Number(voucher.amount_eur) || 0;
    switch (voucher.status as VoucherStatus) {
      case "issued":
        stats.issued += 1;
        stats.openValueEur += amount;
        break;
      case "draft":
        stats.draft += 1;
        break;
      case "redeemed":
        stats.redeemed += 1;
        stats.redeemedValueEur += amount;
        break;
      case "void":
        stats.voided += 1;
        break;
      default:
        break;
    }
  }

  return stats;
}

export async function listVoucherCodes(): Promise<string[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase.from("vouchers").select("code");
  if (error) {
    console.error("listVoucherCodes", error.message);
    return [];
  }
  return (data ?? []).map((row) => String((row as { code: string }).code));
}

export async function listJourneyImpulses(): Promise<JourneyImpulse[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("journey_impulses")
    .select("*")
    .order("send_hour", { ascending: true })
    .order("label", { ascending: true });

  if (error) {
    console.error("listJourneyImpulses", error.message);
    return [];
  }
  return (data ?? []) as JourneyImpulse[];
}

export type ImpulseLogWithBooking = ImpulseLog & {
  bookings: Pick<
    Booking,
    "id" | "booking_number" | "customer_name"
  > | null;
};

export async function listRecentImpulseLogs(
  limit = 20,
): Promise<ImpulseLogWithBooking[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("impulse_logs")
    .select(
      "*, bookings(id, booking_number, customer_name)",
    )
    .order("sent_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("listRecentImpulseLogs", error.message);
    return [];
  }
  return (data ?? []) as ImpulseLogWithBooking[];
}

export type DamageReportWithRelations = DamageReport & {
  bookings: Pick<
    Booking,
    "id" | "booking_number" | "customer_name" | "start_date" | "end_date"
  > | null;
  vehicles: Pick<Vehicle, "id" | "name" | "license_plate"> | null;
  messages: DamageReportMessage[];
};

function mapDamageReportRows(
  data: Array<
    DamageReport & {
      bookings: DamageReportWithRelations["bookings"];
      vehicles: DamageReportWithRelations["vehicles"];
      damage_report_messages?: DamageReportMessage[] | null;
    }
  >,
): DamageReportWithRelations[] {
  return data.map((row) => {
    const messages = [...(row.damage_report_messages ?? [])].sort((a, b) =>
      a.created_at.localeCompare(b.created_at),
    );
    const { damage_report_messages: _ignored, ...rest } = row;
    return { ...rest, messages };
  });
}

export async function listDamageReports(): Promise<DamageReportWithRelations[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  // Kein select(*) auf Messages: nur Felder für Liste/Chat-Anzeige
  const { data, error } = await supabase
    .from("damage_reports")
    .select(
      "id, booking_id, vehicle_id, kind, note, photo_url, status, created_at, closed_at, closed_by_email, closed_summary, invoice_confirmed_at, invoice_confirmed_by_email, bookings(id, booking_number, customer_name, start_date, end_date), vehicles(id, name, license_plate), damage_report_messages(id, damage_report_id, author_role, body, photo_url, created_at)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("listDamageReports", error.message);
    return [];
  }

  return mapDamageReportRows(
    (data ?? []) as unknown as Array<
      DamageReport & {
        bookings: DamageReportWithRelations["bookings"];
        vehicles: DamageReportWithRelations["vehicles"];
        damage_report_messages?: DamageReportMessage[] | null;
      }
    >,
  );
}

/** Zentrale Audit-Liste: behobene Schäden mit Admin-E-Mail + Timestamp. */
export async function listClosedDamageReports(): Promise<
  DamageReportWithRelations[]
> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("damage_reports")
    .select(
      "*, bookings(id, booking_number, customer_name, start_date, end_date), vehicles(id, name, license_plate), damage_report_messages(*)",
    )
    .eq("status", "geschlossen")
    .order("closed_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("listClosedDamageReports", error.message);
    return [];
  }

  return mapDamageReportRows(
    (data ?? []) as Array<
      DamageReport & {
        bookings: DamageReportWithRelations["bookings"];
        vehicles: DamageReportWithRelations["vehicles"];
        damage_report_messages?: DamageReportMessage[] | null;
      }
    >,
  );
}

export async function countNewDamageReports(): Promise<number> {
  const supabase = await requireAdmin();
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from("damage_reports")
    .select("id", { count: "exact", head: true })
    .eq("status", "neu");

  if (error) {
    console.error("countNewDamageReports", error.message);
    return 0;
  }
  return count ?? 0;
}

/** Offene Schäden (alles außer geschlossen/behoben) fürs Admin-Dashboard. */
export async function listOpenDamageReports(): Promise<DamageReportWithRelations[]> {
  const reports = await listDamageReports();
  return reports.filter((report) => report.status !== "geschlossen");
}

/** Abfahrten an einem Starttag (YYYY-MM-DD). Ohne date → heute (Europe/Berlin). */
export async function listDeparturesOnDate(
  date?: string,
): Promise<BookingListItem[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const today = berlinTodayIsoDate();
  const startDate = date ?? today;
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "*, vehicles(id, name, internal_number, license_plate, category, length_cm, width_cm, height_cm, sleeping_places, main_image_url)",
    )
    .eq("start_date", startDate)
    .neq("booking_status", "storniert")
    .order("start_time", { ascending: true, nullsFirst: false })
    .order("booking_number", { ascending: true });

  if (error) {
    console.error("listDeparturesOnDate", error.message);
    return [];
  }

  return ((data ?? []) as BookingWithVehicle[]).map((booking) => ({
    ...booking,
    status: getBookingStatus(
      booking.start_date,
      booking.end_date,
      today,
      booking.returned_at,
    ),
  }));
}

/** Heutige Abfahrten (Starttag Europe/Berlin). */
export async function listTodaysDepartures(): Promise<BookingListItem[]> {
  return listDeparturesOnDate();
}

export type DeparturePrintItem = {
  booking: BookingListItem;
  openDamages: DamageReportWithRelations[];
  extras: BookingExtraWithCatalog[];
};

/** Abfahrten an einem Tag inkl. offener Schäden und Extras für PDF-Druck. */
export async function listDeparturesPrintPack(date?: string): Promise<{
  date: string;
  items: DeparturePrintItem[];
}> {
  const supabase = await requireAdmin();
  const resolvedDate = date ?? berlinTodayIsoDate();
  if (!supabase) return { date: resolvedDate, items: [] };

  const departures = await listDeparturesOnDate(resolvedDate);
  if (departures.length === 0) return { date: resolvedDate, items: [] };

  const bookingIds = departures.map((b) => b.id);
  const vehicleIds = [
    ...new Set(
      departures
        .map((b) => b.vehicle_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const [extrasResult, damagesResult] = await Promise.all([
    supabase
      .from("booking_extras")
      .select(
        "*, rental_extras(id, name, pricing_type, price, is_active)",
      )
      .in("booking_id", bookingIds)
      .order("created_at", { ascending: true }),
    vehicleIds.length > 0
      ? supabase
          .from("damage_reports")
          .select(
            "*, bookings(id, booking_number, customer_name, start_date, end_date), vehicles(id, name, license_plate), damage_report_messages(*)",
          )
          .in("vehicle_id", vehicleIds)
          .neq("status", "geschlossen")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (extrasResult.error) {
    console.error(
      "listDeparturesPrintPack:extras",
      extrasResult.error.message,
    );
  }
  if (damagesResult.error) {
    console.error(
      "listDeparturesPrintPack:damages",
      damagesResult.error.message,
    );
  }

  const extrasByBooking = new Map<string, BookingExtraWithCatalog[]>();
  for (const row of (extrasResult.data ?? []) as BookingExtraWithCatalog[]) {
    const list = extrasByBooking.get(row.booking_id) ?? [];
    list.push(row);
    extrasByBooking.set(row.booking_id, list);
  }

  const openDamages = mapDamageReportRows(
    (damagesResult.data ?? []) as Array<
      DamageReport & {
        bookings: DamageReportWithRelations["bookings"];
        vehicles: DamageReportWithRelations["vehicles"];
        damage_report_messages?: DamageReportMessage[] | null;
      }
    >,
  );

  const items: DeparturePrintItem[] = departures.map((booking) => {
    const vehicleDamages = openDamages.filter(
      (report) =>
        report.vehicle_id === booking.vehicle_id ||
        report.booking_id === booking.id,
    );
    return {
      booking,
      openDamages: vehicleDamages,
      extras: extrasByBooking.get(booking.id) ?? [],
    };
  });

  return { date: resolvedDate, items };
}

/** @deprecated Alias – nutze listDeparturesPrintPack. */
export async function listTodaysDeparturesPrintPack(): Promise<{
  date: string;
  items: DeparturePrintItem[];
}> {
  return listDeparturesPrintPack();
}

/** Heutige Rückgaben (Endtag Europe/Berlin), ohne Stornos. */
export async function listTodaysReturns(): Promise<BookingListItem[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const today = berlinTodayIsoDate();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "*, vehicles(id, name, internal_number, license_plate, category, length_cm, width_cm, height_cm, sleeping_places, main_image_url)",
    )
    .eq("end_date", today)
    .neq("booking_status", "storniert")
    .order("end_time", { ascending: true, nullsFirst: false })
    .order("booking_number", { ascending: true });

  if (error) {
    console.error("listTodaysReturns", error.message);
    return [];
  }

  return ((data ?? []) as BookingWithVehicle[]).map((booking) => ({
    ...booking,
    status: getBookingStatus(
      booking.start_date,
      booking.end_date,
      today,
      booking.returned_at,
    ),
  }));
}

export type VehicleHistory = {
  vehicle: Vehicle;
  bookings: BookingListItem[];
  damages: DamageReportWithRelations[];
};

export async function getVehicleHistory(
  vehicleId: string,
): Promise<VehicleHistory | null> {
  const supabase = await requireAdmin();
  if (!supabase) return null;

  const vehicle = await getVehicle(vehicleId);
  if (!vehicle) return null;

  const today = berlinTodayIsoDate();
  const [bookingsResult, damagesResult] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "*, vehicles(id, name, internal_number, license_plate, category, length_cm, width_cm, height_cm, sleeping_places, main_image_url)",
      )
      .eq("vehicle_id", vehicleId)
      .order("end_date", { ascending: false })
      .order("start_date", { ascending: false }),
    supabase
      .from("damage_reports")
      .select(
        "*, bookings(id, booking_number, customer_name, start_date, end_date), vehicles(id, name, license_plate), damage_report_messages(*)",
      )
      .eq("vehicle_id", vehicleId)
      .order("created_at", { ascending: false }),
  ]);

  if (bookingsResult.error) {
    console.error("getVehicleHistory:bookings", bookingsResult.error.message);
  }
  if (damagesResult.error) {
    console.error("getVehicleHistory:damages", damagesResult.error.message);
  }

  const bookings = ((bookingsResult.data ?? []) as BookingWithVehicle[]).map(
    (booking) => ({
      ...booking,
      status: getBookingStatus(
        booking.start_date,
        booking.end_date,
        today,
        booking.returned_at,
      ),
    }),
  );

  const damages = ((damagesResult.data ?? []) as Array<
    DamageReport & {
      bookings: DamageReportWithRelations["bookings"];
      vehicles: DamageReportWithRelations["vehicles"];
      damage_report_messages?: DamageReportMessage[] | null;
    }
  >).map((row) => {
    const messages = [...(row.damage_report_messages ?? [])].sort((a, b) =>
      a.created_at.localeCompare(b.created_at),
    );
    const { damage_report_messages: _ignored, ...rest } = row;
    return { ...rest, messages };
  });

  return { vehicle, bookings, damages };
}

export async function listLoyaltyOffers(): Promise<LoyaltyOffer[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("loyalty_offers")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("label", { ascending: true });

  if (error) {
    console.error("listLoyaltyOffers", error.message);
    return [];
  }
  return (data ?? []) as LoyaltyOffer[];
}

export type OccupancyBooking = Pick<
  Booking,
  | "id"
  | "booking_number"
  | "customer_name"
  | "customer_email"
  | "vehicle_id"
  | "start_date"
  | "end_date"
  | "booking_status"
  | "source"
>;

export type OccupancyVehicle = Pick<
  Vehicle,
  | "id"
  | "name"
  | "internal_number"
  | "license_plate"
  | "category"
  | "sleeping_places"
  | "sort_order"
>;

/** Fahrzeuge + Buchungen für den Belegungsplan im Datumsfenster. */
export async function getOccupancyPlanData(params: {
  rangeStart: string;
  rangeEnd: string;
}): Promise<{ vehicles: OccupancyVehicle[]; bookings: OccupancyBooking[] }> {
  const supabase = await requireAdmin();
  if (!supabase) return { vehicles: [], bookings: [] };

  const [vehiclesResult, bookingsResult] = await Promise.all([
    supabase
      .from("vehicles")
      .select(
        "id, name, internal_number, license_plate, category, sleeping_places, sort_order",
      )
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("bookings")
      .select(
        "id, booking_number, customer_name, customer_email, vehicle_id, start_date, end_date, booking_status, source",
      )
      .lte("start_date", params.rangeEnd)
      .gte("end_date", params.rangeStart)
      .neq("booking_status", "storniert")
      .order("start_date", { ascending: true }),
  ]);

  if (vehiclesResult.error) {
    console.error("getOccupancyPlanData:vehicles", vehiclesResult.error.message);
  }
  if (bookingsResult.error) {
    console.error("getOccupancyPlanData:bookings", bookingsResult.error.message);
  }

  return {
    vehicles: (vehiclesResult.data ?? []) as OccupancyVehicle[],
    bookings: (bookingsResult.data ?? []) as OccupancyBooking[],
  };
}

export async function listRentalExtras(): Promise<RentalExtra[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("rental_extras")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("listRentalExtras", error.message);
    return [];
  }
  return (data ?? []) as RentalExtra[];
}

/** Aktive Katalog-Extras; bei Edit auch inaktive, die bereits an der Buchung hängen. */
export async function listRentalExtrasForBookingForm(
  selectedExtraIds: string[] = [],
): Promise<RentalExtra[]> {
  const all = await listRentalExtras();
  const selected = new Set(selectedExtraIds);
  return all.filter((extra) => extra.is_active || selected.has(extra.id));
}

export type BookingExtraWithCatalog = BookingExtra & {
  rental_extras: Pick<
    RentalExtra,
    "id" | "name" | "pricing_type" | "price" | "is_active"
  > | null;
};

export async function listBookingExtras(
  bookingId: string,
): Promise<BookingExtraWithCatalog[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("booking_extras")
    .select(
      "*, rental_extras(id, name, pricing_type, price, is_active)",
    )
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("listBookingExtras", error.message);
    return [];
  }
  return (data ?? []) as BookingExtraWithCatalog[];
}

export async function listRentalCategoryRates(): Promise<RentalCategoryRate[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("rental_category_rates")
    .select("*")
    .order("category", { ascending: true });

  if (error) {
    console.error("listRentalCategoryRates", error.message);
    return [];
  }
  return (data ?? []) as RentalCategoryRate[];
}

export async function listRentalSeasonWindows(
  year: number,
): Promise<RentalSeasonWindow[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("rental_season_windows")
    .select("*")
    .eq("year", year)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("listRentalSeasonWindows", error.message);
    return [];
  }
  return (data ?? []) as RentalSeasonWindow[];
}

export async function listRentalSeasonRates(
  year: number,
): Promise<RentalSeasonRate[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("rental_season_rates")
    .select("*")
    .eq("year", year)
    .order("category", { ascending: true });

  if (error) {
    console.error("listRentalSeasonRates", error.message);
    return [];
  }
  return (data ?? []) as RentalSeasonRate[];
}

export async function listRentalSeasonYears(): Promise<number[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("rental_season_windows")
    .select("year");

  if (error) {
    console.error("listRentalSeasonYears", error.message);
    return [];
  }
  const years = [...new Set((data ?? []).map((row) => Number(row.year)))]
    .filter((y) => Number.isFinite(y))
    .sort((a, b) => a - b);
  return years;
}

export async function listRentalSettings(): Promise<RentalSetting[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("rental_settings")
    .select("*")
    .order("key", { ascending: true });

  if (error) {
    console.error("listRentalSettings", error.message);
    return [];
  }
  return (data ?? []) as RentalSetting[];
}

export function rentalSettingsMap(
  rows: RentalSetting[],
): Record<string, string> {
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export type CustomerWithBookingCount = Customer & {
  booking_count: number;
  /** Bestätigte/aktive Buchungen (nicht Anfrage/Storno). */
  confirmed_booking_count: number;
  /** Nächster Starttermin (heute oder später), sonst null. */
  next_start_date: string | null;
  /** Letzter Starttermin in der Vergangenheit, sonst null. */
  last_start_date: string | null;
  /** Ab 2 bestätigten Buchungen. */
  is_stammkunde: boolean;
};

export type CustomerDetail = Customer & {
  bookings: Array<
    Pick<
      Booking,
      | "id"
      | "booking_number"
      | "start_date"
      | "end_date"
      | "booking_status"
      | "rental_price"
      | "vehicle_id"
      | "source"
      | "customer_email"
      | "customer_phone"
    > & {
      vehicles: Pick<Vehicle, "id" | "name" | "license_plate"> | null;
    }
  >;
  confirmed_booking_count: number;
  is_stammkunde: boolean;
  next_booking: CustomerDetail["bookings"][number] | null;
  last_booking: CustomerDetail["bookings"][number] | null;
  /** Aus verknüpften Buchungen, wenn Stammdaten leer sind. */
  contact_suggestions: {
    email: string | null;
    phone: string | null;
    source_booking_number: string | null;
  };
};

export type OrphanBookingRow = {
  id: string;
  booking_number: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  start_date: string;
  end_date: string;
  booking_status: Booking["booking_status"];
  suggested_customer: { id: string; name: string } | null;
};

export async function listCustomers(): Promise<CustomerWithBookingCount[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const today = berlinTodayIsoDate();
  const [{ data, error }, { data: bookingRows, error: bookingError }] =
    await Promise.all([
      supabase
        .from("customers")
        .select("*")
        .order("name", { ascending: true }),
      supabase
        .from("bookings")
        .select("customer_id, start_date, booking_status"),
    ]);

  if (error) {
    console.error("listCustomers", error.message);
    return [];
  }
  if (bookingError) {
    console.error("listCustomers:bookings", bookingError.message);
  }

  type Agg = {
    count: number;
    confirmed: number;
    next: string | null;
    last: string | null;
  };
  const stats = new Map<string, Agg>();

  for (const row of bookingRows ?? []) {
    const id = (row as { customer_id?: string | null }).customer_id;
    if (!id) continue;
    const start = String(
      (row as { start_date?: string }).start_date ?? "",
    );
    const status = String(
      (row as { booking_status?: string }).booking_status ?? "",
    );
    const current = stats.get(id) ?? {
      count: 0,
      confirmed: 0,
      next: null,
      last: null,
    };
    current.count += 1;
    if (status !== "anfrage" && status !== "storniert") {
      current.confirmed += 1;
    }
    if (start) {
      if (start >= today) {
        if (!current.next || start < current.next) current.next = start;
      } else if (!current.last || start > current.last) {
        current.last = start;
      }
    }
    stats.set(id, current);
  }

  return ((data ?? []) as Customer[]).map((customer) => {
    const agg = stats.get(customer.id);
    const confirmed = agg?.confirmed ?? 0;
    return {
      ...customer,
      booking_count: agg?.count ?? 0,
      confirmed_booking_count: confirmed,
      next_start_date: agg?.next ?? null,
      last_start_date: agg?.last ?? null,
      is_stammkunde: confirmed >= 2,
    };
  });
}

/** Mieter mit gleicher E-Mail oder Telefonnummer (normalisiert). */
export async function listCustomerDuplicateGroups() {
  const { findCustomerDuplicateGroups } = await import(
    "@/lib/admin/customer-duplicates"
  );
  const customers = await listCustomers();
  return findCustomerDuplicateGroups(customers);
}

/**
 * Merge: Buchungen von `dropId` → `keepId`, leere Felder auffüllen, Duplikat löschen.
 */
export async function mergeCustomers(params: {
  keepId: string;
  dropId: string;
}): Promise<{ error?: string; success?: string }> {
  const { keepId, dropId } = params;
  if (!keepId || !dropId || keepId === dropId) {
    return { error: "Zwei unterschiedliche Mieter wählen." };
  }

  const supabase = await requireAdmin();
  if (!supabase) return { error: "Supabase nicht konfiguriert." };

  const [{ data: keep }, { data: drop }] = await Promise.all([
    supabase.from("customers").select("*").eq("id", keepId).maybeSingle(),
    supabase.from("customers").select("*").eq("id", dropId).maybeSingle(),
  ]);

  if (!keep || !drop) return { error: "Mieter nicht gefunden." };

  const fill = <T extends string | null>(a: T, b: T): T =>
    (a == null || String(a).trim() === "" ? b : a) as T;

  const merged = {
    name: keep.name || drop.name,
    email: fill(keep.email as string | null, drop.email as string | null),
    phone: fill(keep.phone as string | null, drop.phone as string | null),
    street: fill(keep.street as string | null, drop.street as string | null),
    house_number: fill(
      keep.house_number as string | null,
      drop.house_number as string | null,
    ),
    postal_code: fill(
      keep.postal_code as string | null,
      drop.postal_code as string | null,
    ),
    city: fill(keep.city as string | null, drop.city as string | null),
    country: fill(keep.country as string | null, drop.country as string | null),
    company: fill(keep.company as string | null, drop.company as string | null),
    date_of_birth: fill(
      keep.date_of_birth as string | null,
      drop.date_of_birth as string | null,
    ),
    drivers_license_number: fill(
      keep.drivers_license_number as string | null,
      drop.drivers_license_number as string | null,
    ),
    notes: [keep.notes, drop.notes].filter(Boolean).join("\n\n") || null,
    updated_at: new Date().toISOString(),
  };

  const { error: updateKeepError } = await supabase
    .from("customers")
    .update(merged)
    .eq("id", keepId);
  if (updateKeepError) return { error: updateKeepError.message };

  const { error: reassignError } = await supabase
    .from("bookings")
    .update({
      customer_id: keepId,
      customer_name: merged.name,
      customer_email: merged.email,
    })
    .eq("customer_id", dropId);
  if (reassignError) return { error: reassignError.message };

  const { error: deleteError } = await supabase
    .from("customers")
    .delete()
    .eq("id", dropId);
  if (deleteError) return { error: deleteError.message };

  return { success: "Mieter zusammengeführt." };
}

export async function searchCustomers(
  query: string,
  limit = 20,
): Promise<Customer[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];
  const q = query.trim();
  if (!q) {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .order("name", { ascending: true })
      .limit(limit);
    if (error) {
      console.error("searchCustomers", error.message);
      return [];
    }
    return (data ?? []) as Customer[];
  }

  const safe = q.replace(/[%_,]/g, " ").trim();
  const pattern = `%${safe || q}%`;
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .or(
      [
        `name.ilike.${JSON.stringify(pattern)}`,
        `email.ilike.${JSON.stringify(pattern)}`,
        `phone.ilike.${JSON.stringify(pattern)}`,
        `city.ilike.${JSON.stringify(pattern)}`,
        `postal_code.ilike.${JSON.stringify(pattern)}`,
        `company.ilike.${JSON.stringify(pattern)}`,
      ].join(","),
    )
    .order("name", { ascending: true })
    .limit(limit);

  if (error) {
    console.error("searchCustomers", error.message);
    return [];
  }
  return (data ?? []) as Customer[];
}

export async function getCustomer(id: string): Promise<CustomerDetail | null> {
  const supabase = await requireAdmin();
  if (!supabase) return null;

  const [{ data, error }, { data: bookings, error: bookingsError }] =
    await Promise.all([
      supabase.from("customers").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("bookings")
        .select(
          "id, booking_number, start_date, end_date, booking_status, rental_price, vehicle_id, source, customer_email, customer_phone, vehicles(id, name, license_plate)",
        )
        .eq("customer_id", id)
        .order("start_date", { ascending: false }),
    ]);

  if (error) {
    console.error("getCustomer", error.message);
    return null;
  }
  if (!data) return null;
  if (bookingsError) {
    console.error("getCustomer:bookings", bookingsError.message);
  }

  const normalizedBookings: CustomerDetail["bookings"] = (
    (bookings ?? []) as Array<{
      id: string;
      booking_number: string;
      start_date: string;
      end_date: string;
      booking_status: Booking["booking_status"];
      rental_price: number | null;
      vehicle_id: string;
      source: Booking["source"];
      customer_email: string | null;
      customer_phone: string | null;
      vehicles:
        | Pick<Vehicle, "id" | "name" | "license_plate">
        | Pick<Vehicle, "id" | "name" | "license_plate">[]
        | null;
    }>
  ).map((row) => {
    const vehicle = Array.isArray(row.vehicles)
      ? row.vehicles[0] ?? null
      : row.vehicles;
    return {
      id: row.id,
      booking_number: row.booking_number,
      start_date: row.start_date,
      end_date: row.end_date,
      booking_status: row.booking_status,
      rental_price: row.rental_price,
      vehicle_id: row.vehicle_id,
      source: row.source,
      customer_email: row.customer_email,
      customer_phone: row.customer_phone,
      vehicles: vehicle,
    };
  });

  const today = berlinTodayIsoDate();
  const confirmed = normalizedBookings.filter(
    (b) => b.booking_status !== "anfrage" && b.booking_status !== "storniert",
  );
  const upcoming = normalizedBookings
    .filter((b) => b.start_date >= today && b.booking_status !== "storniert")
    .sort((a, b) => a.start_date.localeCompare(b.start_date));
  const past = normalizedBookings
    .filter((b) => b.start_date < today)
    .sort((a, b) => b.start_date.localeCompare(a.start_date));

  const customer = data as Customer;
  let suggestedEmail: string | null = null;
  let suggestedPhone: string | null = null;
  let sourceBookingNumber: string | null = null;
  for (const booking of normalizedBookings) {
    if (!suggestedEmail && booking.customer_email?.trim()) {
      suggestedEmail = booking.customer_email.trim().toLowerCase();
      sourceBookingNumber = booking.booking_number;
    }
    if (!suggestedPhone && booking.customer_phone?.trim()) {
      suggestedPhone = booking.customer_phone.trim();
      if (!sourceBookingNumber) sourceBookingNumber = booking.booking_number;
    }
    if (suggestedEmail && suggestedPhone) break;
  }

  return {
    ...customer,
    bookings: normalizedBookings,
    confirmed_booking_count: confirmed.length,
    is_stammkunde: confirmed.length >= 2,
    next_booking: upcoming[0] ?? null,
    last_booking: past[0] ?? null,
    contact_suggestions: {
      email:
        !customer.email?.trim() && suggestedEmail ? suggestedEmail : null,
      phone:
        !customer.phone?.trim() && suggestedPhone ? suggestedPhone : null,
      source_booking_number:
        (!customer.email?.trim() && suggestedEmail) ||
        (!customer.phone?.trim() && suggestedPhone)
          ? sourceBookingNumber
          : null,
    },
  };
}

/** Buchungen ohne customer_id – Kandidaten zum Anlegen/Verknüpfen. */
export async function listOrphanBookings(): Promise<OrphanBookingRow[]> {
  const supabase = await requireAdmin();
  if (!supabase) return [];

  const [{ data: bookings, error }, { data: customers, error: customersError }] =
    await Promise.all([
      supabase
        .from("bookings")
        .select(
          "id, booking_number, customer_name, customer_email, customer_phone, start_date, end_date, booking_status",
        )
        .is("customer_id", null)
        .order("start_date", { ascending: false })
        .limit(50),
      supabase.from("customers").select("id, name, email, phone"),
    ]);

  if (error) {
    console.error("listOrphanBookings", error.message);
    return [];
  }
  if (customersError) {
    console.error("listOrphanBookings:customers", customersError.message);
  }

  const { normalizeEmail, normalizePhone } = await import(
    "@/lib/admin/customer-duplicates"
  );

  const byEmail = new Map<string, { id: string; name: string }>();
  const byPhone = new Map<string, { id: string; name: string }>();
  for (const row of (customers ?? []) as Array<
    Pick<Customer, "id" | "name" | "email" | "phone">
  >) {
    const email = normalizeEmail(row.email);
    const phone = normalizePhone(row.phone);
    if (email) byEmail.set(email, { id: row.id, name: row.name });
    if (phone) byPhone.set(phone, { id: row.id, name: row.name });
  }

  return ((bookings ?? []) as Array<{
    id: string;
    booking_number: string;
    customer_name: string;
    customer_email: string | null;
    customer_phone: string | null;
    start_date: string;
    end_date: string;
    booking_status: Booking["booking_status"];
  }>).map((booking) => {
    const email = normalizeEmail(booking.customer_email);
    const phone = normalizePhone(booking.customer_phone);
    const suggested =
      (email ? byEmail.get(email) : null) ??
      (phone ? byPhone.get(phone) : null) ??
      null;
    return {
      ...booking,
      suggested_customer: suggested,
    };
  });
}

/** Orphan-Buchung an bestehenden Mieter hängen; leere Kontaktfelder auffüllen. */
export async function linkBookingToCustomer(params: {
  bookingId: string;
  customerId: string;
}): Promise<{ error?: string; success?: string }> {
  const { bookingId, customerId } = params;
  if (!bookingId || !customerId) {
    return { error: "Buchung und Mieter sind Pflicht." };
  }

  const supabase = await requireAdmin();
  if (!supabase) return { error: "Supabase nicht konfiguriert." };

  const [{ data: booking }, { data: customer }] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id, customer_id, customer_name, customer_email, customer_phone",
      )
      .eq("id", bookingId)
      .maybeSingle(),
    supabase.from("customers").select("*").eq("id", customerId).maybeSingle(),
  ]);

  if (!booking) return { error: "Buchung nicht gefunden." };
  if (!customer) return { error: "Mieter nicht gefunden." };
  if (booking.customer_id && booking.customer_id !== customerId) {
    return { error: "Buchung ist bereits einem anderen Mieter zugeordnet." };
  }

  const { error: linkError } = await supabase
    .from("bookings")
    .update({
      customer_id: customerId,
      customer_name: customer.name || booking.customer_name,
      customer_email: customer.email ?? booking.customer_email,
      customer_phone: customer.phone ?? booking.customer_phone,
    })
    .eq("id", bookingId);
  if (linkError) return { error: linkError.message };

  const fill = <T extends string | null>(a: T, b: T): T =>
    (a == null || String(a).trim() === "" ? b : a) as T;
  const patch = {
    email: fill(
      customer.email as string | null,
      (booking.customer_email as string | null) ?? null,
    ),
    phone: fill(
      customer.phone as string | null,
      (booking.customer_phone as string | null) ?? null,
    ),
    updated_at: new Date().toISOString(),
  };
  if (patch.email !== customer.email || patch.phone !== customer.phone) {
    await supabase.from("customers").update(patch).eq("id", customerId);
  }

  return { success: "Buchung verknüpft." };
}

/** Aus Orphan-Buchung Mieter anlegen (oder bestehenden matchen) und verknüpfen. */
export async function createCustomerFromOrphanBooking(
  bookingId: string,
): Promise<{ error?: string; success?: string; customerId?: string }> {
  if (!bookingId) return { error: "Buchung fehlt." };

  const supabase = await requireAdmin();
  if (!supabase) return { error: "Supabase nicht konfiguriert." };

  const { data: booking } = await supabase
    .from("bookings")
    .select(
      "id, customer_id, customer_name, customer_email, customer_phone, booking_number",
    )
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) return { error: "Buchung nicht gefunden." };
  if (booking.customer_id) {
    return {
      error: "Buchung ist bereits verknüpft.",
      customerId: booking.customer_id as string,
    };
  }

  const { normalizeEmail, normalizePhone } = await import(
    "@/lib/admin/customer-duplicates"
  );
  const email = normalizeEmail(booking.customer_email as string | null);
  const phone = normalizePhone(booking.customer_phone as string | null);

  let existingId: string | null = null;
  if (email) {
    const { data: byEmail } = await supabase
      .from("customers")
      .select("id")
      .eq("email", email)
      .limit(1)
      .maybeSingle();
    existingId = byEmail?.id ?? null;
  }
  if (!existingId && phone) {
    const { data: candidates } = await supabase
      .from("customers")
      .select("id, phone")
      .not("phone", "is", null)
      .limit(200);
    for (const row of candidates ?? []) {
      if (normalizePhone(row.phone as string | null) === phone) {
        existingId = row.id as string;
        break;
      }
    }
  }

  if (existingId) {
    const linked = await linkBookingToCustomer({
      bookingId,
      customerId: existingId,
    });
    if (linked.error) return linked;
    return {
      success: "Bestehenden Mieter erkannt und Buchung verknüpft.",
      customerId: existingId,
    };
  }

  const name = String(booking.customer_name ?? "").trim() || "Unbekannt";
  const { data: created, error: createError } = await supabase
    .from("customers")
    .insert({
      name,
      email,
      phone: (booking.customer_phone as string | null)?.trim() || null,
      country: "DE",
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (createError || !created) {
    return { error: createError?.message ?? "Mieter konnte nicht angelegt werden." };
  }

  const linked = await linkBookingToCustomer({
    bookingId,
    customerId: created.id,
  });
  if (linked.error) return linked;

  return {
    success: `Mieter angelegt und mit ${booking.booking_number} verknüpft.`,
    customerId: created.id,
  };
}

/** Leere Stammdaten-Felder aus verknüpften Buchungen übernehmen. */
export async function applyContactSuggestionsFromBookings(
  customerId: string,
): Promise<{ error?: string; success?: string }> {
  const customer = await getCustomer(customerId);
  if (!customer) return { error: "Mieter nicht gefunden." };

  const email = customer.contact_suggestions.email;
  const phone = customer.contact_suggestions.phone;
  if (!email && !phone) {
    return { error: "Keine Kontaktdaten in Buchungen gefunden." };
  }

  const supabase = await requireAdmin();
  if (!supabase) return { error: "Supabase nicht konfiguriert." };

  const { error } = await supabase
    .from("customers")
    .update({
      email: customer.email?.trim() ? customer.email : email,
      phone: customer.phone?.trim() ? customer.phone : phone,
      updated_at: new Date().toISOString(),
    })
    .eq("id", customerId);

  if (error) return { error: error.message };
  return { success: "Kontaktdaten aus Buchung übernommen." };
}

export type {
  Booking,
  Customer,
  DamageReport,
  ImpulseLog,
  Inquiry,
  JourneyImpulse,
  LoyaltyOffer,
  Referral,
  RentalCategoryRate,
  RentalExtra,
  RentalSeasonRate,
  RentalSeasonWindow,
  RentalSetting,
  ReviewFeedback,
};
