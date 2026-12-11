import { datesOverlap } from "@/lib/admin/booking-overlap";
import {
  rentalRulesFromMap,
  type RentalBookingRules,
} from "@/lib/admin/rental-rules";
import {
  computeSeasonalRentalPrice,
  type SeasonRateLike,
  type SeasonWindowLike,
} from "@/lib/admin/rental-seasons";
import {
  MIETKLASSE_CODES,
  MIETKLASSE_FAMILY_LABELS,
  MIETKLASSE_HERO_IMAGE,
  MIETKLASSE_MODEL_LABELS,
  mietklasseFamily,
  type MietklasseCode,
  type MietklasseFamily,
} from "@/lib/mietklassen";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Booking,
  RentalCategoryRate,
  RentalExtra,
  RentalSeasonRate,
  RentalSeasonWindow,
  RentalSetting,
  Vehicle,
} from "@/types/database";
import { connection } from "next/server";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export type PublicRentalSettings = {
  station_name: string;
  default_pickup_time: string;
  default_return_time: string;
  deposit_eur: string;
  /** Fixe Übergabepauschale in EUR (Anzeige/Rechnung). */
  handover_fee_eur: string;
  contact_name: string;
  contact_email: string;
  payment_note: string;
  embed_allowed_origins: string;
  min_rental_days: number;
  booking_lead_days: number;
  short_rental_contact_email: string;
  short_rental_hint: string;
};

const DEFAULT_SETTINGS: PublicRentalSettings = {
  station_name: "CarWo",
  default_pickup_time: "15:00",
  default_return_time: "11:00",
  deposit_eur: "",
  handover_fee_eur: "160",
  contact_name: "CarWo Frank Pfeiffer",
  contact_email: "service@carwo.de",
  payment_note: "Online-Zahlung folgt später; Buchung zunächst als Anfrage.",
  embed_allowed_origins: "https://carwo.de,https://www.carwo.de",
  min_rental_days: 5,
  booking_lead_days: 0,
  short_rental_contact_email: "miet@carwo.de",
  short_rental_hint:
    "Kürzere Mietzeiten bzw. kurzfristige Buchungen sind nur als Anfrage möglich. Bitte den Kunden auf {email} verweisen.",
};

function settingsFromMap(map: Record<string, string>): PublicRentalSettings {
  const rules = rentalRulesFromMap(map);
  return {
    station_name: map.station_name || DEFAULT_SETTINGS.station_name,
    default_pickup_time:
      map.default_pickup_time || DEFAULT_SETTINGS.default_pickup_time,
    default_return_time:
      map.default_return_time || DEFAULT_SETTINGS.default_return_time,
    deposit_eur: map.deposit_eur ?? "",
    handover_fee_eur:
      map.handover_fee_eur ?? DEFAULT_SETTINGS.handover_fee_eur,
    contact_name: map.contact_name || DEFAULT_SETTINGS.contact_name,
    contact_email: map.contact_email || DEFAULT_SETTINGS.contact_email,
    payment_note: map.payment_note || DEFAULT_SETTINGS.payment_note,
    embed_allowed_origins:
      map.embed_allowed_origins || DEFAULT_SETTINGS.embed_allowed_origins,
    min_rental_days: rules.minRentalDays,
    booking_lead_days: rules.bookingLeadDays,
    short_rental_contact_email: rules.shortRentalContactEmail,
    short_rental_hint: rules.shortRentalHint,
  };
}

export function publicRulesFromSettings(
  settings: PublicRentalSettings,
): RentalBookingRules {
  return {
    minRentalDays: settings.min_rental_days,
    bookingLeadDays: settings.booking_lead_days,
    shortRentalContactEmail: settings.short_rental_contact_email,
    shortRentalHint: settings.short_rental_hint,
  };
}

export async function getPublicRentalSettings(): Promise<PublicRentalSettings> {
  await connection();
  if (!isSupabaseConfigured()) return { ...DEFAULT_SETTINGS };

  const supabase = createAdminClient();
  const { data, error } = await supabase.from("rental_settings").select("*");
  if (error) {
    console.error("getPublicRentalSettings", error.message);
    return { ...DEFAULT_SETTINGS };
  }

  const map = Object.fromEntries(
    ((data ?? []) as RentalSetting[]).map((row) => [row.key, row.value]),
  );
  return settingsFromMap(map);
}

export async function listActiveRentalExtras(): Promise<RentalExtra[]> {
  await connection();
  if (!isSupabaseConfigured()) return [];

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("rental_extras")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("listActiveRentalExtras", error.message);
    return [];
  }
  return (data ?? []) as RentalExtra[];
}

export async function listPublicCategoryRates(): Promise<RentalCategoryRate[]> {
  await connection();
  if (!isSupabaseConfigured()) return [];

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("rental_category_rates")
    .select("*")
    .order("category", { ascending: true });

  if (error) {
    console.error("listPublicCategoryRates", error.message);
    return [];
  }
  return (data ?? []) as RentalCategoryRate[];
}

type VehicleLite = Pick<
  Vehicle,
  | "id"
  | "name"
  | "category"
  | "main_image_url"
  | "sleeping_places"
  | "seats_with_belt"
  | "required_license"
  | "fuel_type"
  | "transmission"
  | "description"
  | "equipment_highlights"
  | "sort_order"
>;

type BookingLite = Pick<
  Booking,
  "id" | "vehicle_id" | "start_date" | "end_date" | "booking_status"
>;

async function loadFleetAndBookings(range?: {
  start: string;
  end: string;
}): Promise<{ vehicles: VehicleLite[]; bookings: BookingLite[] }> {
  await connection();
  if (!isSupabaseConfigured()) return { vehicles: [], bookings: [] };

  const supabase = createAdminClient();
  const vehiclesResult = await supabase
    .from("vehicles")
    .select(
      "id, name, category, main_image_url, sleeping_places, seats_with_belt, required_license, fuel_type, transmission, description, equipment_highlights, sort_order",
    )
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (vehiclesResult.error) {
    console.error("loadFleetAndBookings:vehicles", vehiclesResult.error.message);
  }

  let bookingsQuery = supabase
    .from("bookings")
    .select("id, vehicle_id, start_date, end_date, booking_status")
    .neq("booking_status", "storniert");

  if (range) {
    bookingsQuery = bookingsQuery
      .lte("start_date", range.end)
      .gte("end_date", range.start);
  }

  const bookingsResult = await bookingsQuery;
  if (bookingsResult.error) {
    console.error("loadFleetAndBookings:bookings", bookingsResult.error.message);
  }

  return {
    vehicles: (vehiclesResult.data ?? []) as VehicleLite[],
    bookings: (bookingsResult.data ?? []) as BookingLite[],
  };
}

function vehicleFreeInRange(
  vehicleId: string,
  start: string,
  end: string,
  bookings: BookingLite[],
): boolean {
  return !bookings.some(
    (booking) =>
      booking.vehicle_id === vehicleId &&
      datesOverlap(start, end, booking.start_date, booking.end_date),
  );
}

export type CategoryOffer = {
  category: MietklasseCode;
  family: MietklasseFamily;
  familyLabel: string;
  dailyRate: number | null;
  vehicleCount: number;
  availableCount: number;
  sampleImageUrl: string | null;
  sampleName: string | null;
};

export async function listCategoryOffers(params: {
  start: string;
  end: string;
  families?: MietklasseFamily[];
  groups?: MietklasseCode[];
}): Promise<CategoryOffer[]> {
  const [rates, fleet] = await Promise.all([
    listPublicCategoryRates(),
    loadFleetAndBookings({ start: params.start, end: params.end }),
  ]);

  const rateByCategory = new Map(
    rates.map((row) => [row.category, row.daily_rate]),
  );

  const offers: CategoryOffer[] = [];

  for (const category of MIETKLASSE_CODES) {
    const family = mietklasseFamily(category);
    if (!family) continue;

    if (params.families?.length && !params.families.includes(family)) continue;
    if (params.groups?.length && !params.groups.includes(category)) continue;

    const vehicles = fleet.vehicles.filter((v) => v.category === category);
    const available = vehicles.filter((v) =>
      vehicleFreeInRange(v.id, params.start, params.end, fleet.bookings),
    );
    const sample = available[0] ?? vehicles[0] ?? null;
    const rawRate = rateByCategory.get(category);
    const dailyRate =
      rawRate == null || Number.isNaN(Number(rawRate))
        ? null
        : Number(rawRate);

    offers.push({
      category,
      family,
      familyLabel: MIETKLASSE_FAMILY_LABELS[family],
      dailyRate,
      vehicleCount: vehicles.length,
      availableCount: available.length,
      sampleImageUrl:
        MIETKLASSE_HERO_IMAGE[category] ?? sample?.main_image_url ?? null,
      sampleName: MIETKLASSE_MODEL_LABELS[category] ?? sample?.name ?? null,
    });
  }

  return offers;
}

export type CategoryDetail = {
  category: MietklasseCode;
  family: MietklasseFamily;
  familyLabel: string;
  dailyRate: number | null;
  vehicle: VehicleLite | null;
  availableVehicles: VehicleLite[];
  occupiedDates: string[];
};

export async function getCategoryDetail(params: {
  category: string;
  start: string;
  end: string;
}): Promise<CategoryDetail | null> {
  if (!MIETKLASSE_CODES.includes(params.category as MietklasseCode)) {
    return null;
  }
  const category = params.category as MietklasseCode;
  const family = mietklasseFamily(category);
  if (!family) return null;

  const calendarStart = params.start;
  const calendarEndPad = (() => {
    const d = new Date(`${params.end}T12:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + 1);
    return d.toISOString().slice(0, 10);
  })();

  const [rates, fleet] = await Promise.all([
    listPublicCategoryRates(),
    loadFleetAndBookings({ start: calendarStart, end: calendarEndPad }),
  ]);

  const rateRow = rates.find((row) => row.category === category);
  const dailyRate =
    rateRow?.daily_rate == null || Number.isNaN(Number(rateRow.daily_rate))
      ? null
      : Number(rateRow.daily_rate);

  const vehicles = fleet.vehicles.filter((v) => v.category === category);
  const availableVehicles = vehicles.filter((v) =>
    vehicleFreeInRange(v.id, params.start, params.end, fleet.bookings),
  );

  const occupied = new Set<string>();
  for (const vehicle of vehicles) {
    const vehicleBookings = fleet.bookings.filter(
      (b) => b.vehicle_id === vehicle.id,
    );
    for (const booking of vehicleBookings) {
      let cursor = booking.start_date;
      while (cursor <= booking.end_date) {
        const allBusy = vehicles.every((v) =>
          fleet.bookings.some(
            (b) =>
              b.vehicle_id === v.id &&
              datesOverlap(cursor, cursor, b.start_date, b.end_date),
          ),
        );
        if (allBusy) occupied.add(cursor);
        const next = new Date(`${cursor}T12:00:00Z`);
        next.setUTCDate(next.getUTCDate() + 1);
        cursor = next.toISOString().slice(0, 10);
      }
    }
  }

  return {
    category,
    family,
    familyLabel: MIETKLASSE_FAMILY_LABELS[family],
    dailyRate,
    vehicle: availableVehicles[0] ?? vehicles[0] ?? null,
    availableVehicles,
    occupiedDates: [...occupied].sort(),
  };
}

export async function findAvailableVehicleId(params: {
  category: MietklasseCode;
  start: string;
  end: string;
  vehicleId?: string | null;
}): Promise<string | null> {
  const detail = await getCategoryDetail(params);
  if (!detail) return null;
  if (params.vehicleId) {
    const match = detail.availableVehicles.find((v) => v.id === params.vehicleId);
    if (match) return match.id;
  }
  return detail.availableVehicles[0]?.id ?? null;
}

export async function getPublicVehicleById(
  vehicleId: string,
): Promise<VehicleLite | null> {
  await connection();
  if (!isSupabaseConfigured() || !vehicleId) return null;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(
      "id, name, category, main_image_url, sleeping_places, seats_with_belt, required_license, fuel_type, transmission, description, equipment_highlights, sort_order",
    )
    .eq("id", vehicleId)
    .maybeSingle();
  if (error) {
    console.error("getPublicVehicleById", error.message);
    return null;
  }
  return (data as VehicleLite | null) ?? null;
}

async function listSeasonDataForRange(
  start: string,
  end: string,
): Promise<{ windows: SeasonWindowLike[]; rates: SeasonRateLike[] }> {
  await connection();
  if (!isSupabaseConfigured()) return { windows: [], rates: [] };

  const startYear = Number.parseInt(start.slice(0, 4), 10);
  const endYear = Number.parseInt(end.slice(0, 4), 10);
  const years = [...new Set([startYear, endYear].filter(Number.isFinite))];
  if (years.length === 0) return { windows: [], rates: [] };

  const supabase = createAdminClient();
  const [windowsResult, ratesResult] = await Promise.all([
    supabase
      .from("rental_season_windows")
      .select("season_key, start_date, end_date, year")
      .in("year", years),
    supabase
      .from("rental_season_rates")
      .select("category, season_key, daily_rate, year")
      .in("year", years),
  ]);

  if (windowsResult.error) {
    console.error("listSeasonDataForRange:windows", windowsResult.error.message);
  }
  if (ratesResult.error) {
    console.error("listSeasonDataForRange:rates", ratesResult.error.message);
  }

  return {
    windows: ((windowsResult.data ?? []) as RentalSeasonWindow[]).map((row) => ({
      season_key: row.season_key,
      start_date: row.start_date,
      end_date: row.end_date,
    })),
    rates: ((ratesResult.data ?? []) as RentalSeasonRate[]).map((row) => ({
      category: row.category,
      season_key: row.season_key,
      daily_rate: row.daily_rate,
    })),
  };
}

/** Saisonpreis wenn vollständig; sonst flat Tagessatz als Fallback. */
export async function resolvePublicBasePrice(params: {
  category: string;
  start: string;
  end: string;
  flatDailyRate: number | null;
}): Promise<{
  baseTotal: number | null;
  dailyRate: number | null;
  seasonal: boolean;
  missingSeasonRates: boolean;
  segments: Array<{
    seasonKey: string;
    label: string;
    nights: number;
    dailyRate: number;
    subtotal: number;
  }>;
}> {
  const season = await listSeasonDataForRange(params.start, params.end);
  const seasonal = computeSeasonalRentalPrice({
    category: params.category,
    startDate: params.start,
    endDate: params.end,
    windows: season.windows,
    rates: season.rates,
  });

  if (seasonal && !seasonal.missing && seasonal.nights > 0) {
    return {
      baseTotal: seasonal.total,
      dailyRate:
        Math.round((seasonal.total / seasonal.nights) * 100) / 100,
      seasonal: true,
      missingSeasonRates: false,
      segments: seasonal.segments,
    };
  }

  const days = Math.max(
    0,
    Math.round(
      (Date.parse(`${params.end}T00:00:00Z`) -
        Date.parse(`${params.start}T00:00:00Z`)) /
        86_400_000,
    ),
  );
  const flat =
    params.flatDailyRate == null || days <= 0
      ? null
      : params.flatDailyRate * days;

  return {
    baseTotal: flat,
    dailyRate: params.flatDailyRate,
    seasonal: false,
    missingSeasonRates: Boolean(seasonal?.missing),
    segments: [],
  };
}

export async function suggestPublicBookingNumber(
  year?: number,
): Promise<string> {
  await connection();
  const {
    bookingYearNow,
    formatSequentialBookingNumber,
    nextSequentialBookingNumber,
  } = await import("@/lib/booking/booking-number");
  const resolvedYear = year ?? bookingYearNow();
  if (!isSupabaseConfigured()) {
    return formatSequentialBookingNumber(resolvedYear, 1);
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("booking_number")
    .or(
      `booking_number.like.${resolvedYear}-%,booking_number.ilike.CW-${resolvedYear}-%`,
    );

  if (error) {
    console.error("suggestPublicBookingNumber", error.message);
    return formatSequentialBookingNumber(resolvedYear, 1);
  }

  return nextSequentialBookingNumber(
    (data ?? []).map(
      (row) => (row as { booking_number?: string }).booking_number,
    ),
    resolvedYear,
  );
}
