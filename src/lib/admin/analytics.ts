import {
  bookingHasOpenPayments,
  bookingHasOverduePayments,
  buildBookingPaymentSchedule,
  paymentSettingsFromMap,
} from "@/lib/admin/booking-payments";
import {
  listBookings,
  listCustomers,
  listDamageReports,
  listInquiries,
  listReferrals,
  listRentalSettings,
  listReviewsFeedback,
  listVehicles,
  rentalSettingsMap,
  type BookingListItem,
} from "@/lib/admin/data";
import { MIETKLASSE_MODEL_LABELS, type MietklasseCode } from "@/lib/mietklassen";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import { connection } from "next/server";

export type MonthPoint = {
  month: string;
  label: string;
  value: number;
};

export type NamedCount = {
  key: string;
  label: string;
  value: number;
  hint?: string;
};

/** Fahrzeug-Kennzahlen (nicht stornierte Buchungen). */
export type VehicleAnalyticsRow = {
  key: string;
  label: string;
  /** Anzahl Vermietungen / Mieterträge */
  rentalCount: number;
  /** Auslastung in Miettagen (Nächte) */
  rentalDays: number;
  /** Umsatz brutto (inkl. MwSt.) */
  revenueGross: number;
  /** Umsatz netto (ohne MwSt.) */
  revenueNet: number;
};

/**
 * Mietpreise in der App sind brutto (inkl. MwSt.).
 * Standard-Umsatzsteuer DE für Vermietung: 19 %.
 */
export const RENTAL_VAT_RATE = 0.19;

export function grossToNet(gross: number, vatRate = RENTAL_VAT_RATE): number {
  if (!Number.isFinite(gross) || gross === 0) return 0;
  return Math.round((gross / (1 + vatRate)) * 100) / 100;
}

export type AnalyticsDashboard = {
  generatedAt: string;
  months: string[];
  vatRate: number;
  /** 1 */ bookingInquiriesByMonth: MonthPoint[];
  /** 2 */ bookingsCreatedByMonth: MonthPoint[];
  /** 3 */ departuresByMonth: MonthPoint[];
  /** 4 */ conversionByMonth: Array<MonthPoint & { confirmed: number; inquiries: number }>;
  /** 5 */ cancelRateByMonth: Array<MonthPoint & { cancelled: number; total: number }>;
  /** 6 */ revenueByMonth: MonthPoint[];
  /** 6b Netto */ revenueNetByMonth: MonthPoint[];
  /** 7 */ topCategories: NamedCount[];
  /** 8 */ sources: NamedCount[];
  /** 9 */   avgRentalNights: number | null;
  rentalNightsByMonth: MonthPoint[];
  /** Auslastung % ≈ Mietnächte / (Fahrzeuge × Monatstage) */
  occupancyByMonth: MonthPoint[];
  fleetSize: number;
  /** 10 */ openPayments: { open: number; overdue: number };
  /** 11 */ damagesByStatus: NamedCount[];
  damagesByKind: NamedCount[];
  /** 12 */ reviews: {
    average: number | null;
    count: number;
    byMonth: MonthPoint[];
    googleRedirects: number;
  };
  /** 13 */ renterInquiriesByMonth: MonthPoint[];
  renterInquiriesByType: NamedCount[];
  /** 14 */ referrals: { codes: number; redemptions: number };
  /** 15 */ customers: {
    total: number;
    stammkunden: number;
    stammkundenShare: number | null;
  };
  /** 16 */ avgLeadDays: number | null;
  /**
   * 17–19: Pro Fahrzeug – Auslastung in Tagen, Anzahl Mieterträge,
   * Umsatz netto (MwSt. herausgerechnet).
   */
  perVehicle: VehicleAnalyticsRow[];
  kpis: {
    /** Brutto (inkl. MwSt.) */
    revenueTotalGross: number;
    /** Netto (ohne MwSt.) */
    revenueTotalNet: number;
    /** Alias = netto, für bestehende Anzeigen */
    revenueTotal: number;
    activeConfirmed: number;
    openBookingInquiries: number;
    openRenterInquiries: number;
    /** Summe Miettage (nicht storniert) */
    rentalDaysTotal: number;
  };
};

const SOURCE_LABELS: Record<string, string> = {
  admin: "Admin",
  public: "Website",
  embed: "Embed",
};

const DAMAGE_STATUS_LABELS: Record<string, string> = {
  neu: "Neu",
  gesehen: "Gesehen",
  ersatzteil_bestellt: "Ersatzteil",
  geschlossen: "Geschlossen",
};

const DAMAGE_KIND_LABELS: Record<string, string> = {
  vorschaden: "Vorschaden",
  unterwegs: "Unterwegs",
  ruecknahme: "Rücknahme",
};

const INQUIRY_TYPE_LABELS: Record<string, string> = {
  extension: "Verlängerung",
  purchase: "Kaufinteresse",
};

function berlinYearMonthFromInstant(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date(iso))
    .slice(0, 7);
}

function berlinYearMonthFromDate(dateIso: string): string {
  return dateIso.slice(0, 7);
}

function monthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return ym;
  return new Intl.DateTimeFormat("de-DE", {
    month: "short",
    year: "numeric",
    timeZone: "Europe/Berlin",
  }).format(new Date(Date.UTC(y, m - 1, 1)));
}

function lastNMonths(n: number, today = berlinTodayIsoDate()): string[] {
  const [y, m] = today.split("-").map(Number);
  const out: string[] = [];
  let year = y!;
  let month = m!;
  for (let i = 0; i < n; i += 1) {
    out.unshift(`${year}-${String(month).padStart(2, "0")}`);
    month -= 1;
    if (month < 1) {
      month = 12;
      year -= 1;
    }
  }
  return out;
}

function nightsBetween(start: string, end: string): number {
  const a = Date.parse(`${start}T12:00:00Z`);
  const b = Date.parse(`${end}T12:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

function daysBetweenInstantAndDate(createdAt: string, startDate: string): number | null {
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return null;
  const createdDay = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(created);
  const a = Date.parse(`${createdDay}T12:00:00Z`);
  const b = Date.parse(`${startDate}T12:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.round((b - a) / 86_400_000);
}

function emptySeries(months: string[]): MonthPoint[] {
  return months.map((month) => ({
    month,
    label: monthLabel(month),
    value: 0,
  }));
}

function bump(
  series: MonthPoint[],
  month: string | null | undefined,
  amount = 1,
) {
  if (!month) return;
  const row = series.find((item) => item.month === month);
  if (row) row.value += amount;
}

function isBookingInquiry(booking: BookingListItem): boolean {
  return booking.booking_status === "anfrage";
}

function isCancelled(booking: BookingListItem): boolean {
  return booking.booking_status === "storniert";
}

function isConfirmedLike(booking: BookingListItem): boolean {
  return booking.booking_status === "confirmed";
}

export async function loadAnalyticsDashboard(
  monthCount = 12,
): Promise<AnalyticsDashboard> {
  await connection();
  const today = berlinTodayIsoDate();
  const months = lastNMonths(monthCount, today);

  const [
    bookings,
    vehicles,
    customers,
    inquiries,
    damages,
    reviews,
    referrals,
    settingsRows,
  ] = await Promise.all([
    listBookings(),
    listVehicles(),
    listCustomers(),
    listInquiries(),
    listDamageReports(),
    listReviewsFeedback(),
    listReferrals(),
    listRentalSettings(),
  ]);

  const bookingInquiriesByMonth = emptySeries(months);
  const bookingsCreatedByMonth = emptySeries(months);
  const departuresByMonth = emptySeries(months);
  const revenueByMonth = emptySeries(months);
  const rentalNightsByMonth = emptySeries(months);
  const renterInquiriesByMonth = emptySeries(months);
  const reviewsByMonth = emptySeries(months);

  const conversionByMonth = months.map((month) => ({
    month,
    label: monthLabel(month),
    value: 0,
    confirmed: 0,
    inquiries: 0,
  }));
  const cancelRateByMonth = months.map((month) => ({
    month,
    label: monthLabel(month),
    value: 0,
    cancelled: 0,
    total: 0,
  }));

  const categoryMap = new Map<string, number>();
  const sourceMap = new Map<string, number>();
  const perVehicleMap = new Map<
    string,
    {
      label: string;
      rentalCount: number;
      rentalDays: number;
      revenueGross: number;
    }
  >();
  let nightsSum = 0;
  let nightsCount = 0;
  let leadSum = 0;
  let leadCount = 0;
  let revenueTotalGross = 0;
  let rentalDaysTotal = 0;

  for (const booking of bookings) {
    const createdMonth = berlinYearMonthFromInstant(booking.created_at);
    const startMonth = berlinYearMonthFromDate(booking.start_date);

    bump(bookingsCreatedByMonth, createdMonth);
    if (isBookingInquiry(booking)) {
      bump(bookingInquiriesByMonth, createdMonth);
    }

    const createdRow = conversionByMonth.find((r) => r.month === createdMonth);
    if (createdRow) {
      if (isBookingInquiry(booking) || isConfirmedLike(booking) || isCancelled(booking)) {
        // Alle neuen Vorgänge zählen für Funnel-Basis
      }
      if (isBookingInquiry(booking)) createdRow.inquiries += 1;
      if (isConfirmedLike(booking)) createdRow.confirmed += 1;
    }

    const cancelRow = cancelRateByMonth.find((r) => r.month === createdMonth);
    if (cancelRow) {
      cancelRow.total += 1;
      if (isCancelled(booking)) cancelRow.cancelled += 1;
    }

    if (!isCancelled(booking)) {
      bump(departuresByMonth, startMonth);
      const price =
        booking.rental_price == null ? 0 : Number(booking.rental_price);
      if (Number.isFinite(price)) {
        bump(revenueByMonth, startMonth, price);
        revenueTotalGross += price;
      }
      const nights = nightsBetween(booking.start_date, booking.end_date);
      bump(rentalNightsByMonth, startMonth, nights);
      if (nights > 0) {
        nightsSum += nights;
        nightsCount += 1;
        rentalDaysTotal += nights;
      }

      const category = booking.vehicles?.category ?? "offen";
      categoryMap.set(category, (categoryMap.get(category) ?? 0) + 1);

      const source = booking.source || "admin";
      sourceMap.set(source, (sourceMap.get(source) ?? 0) + 1);

      const lead = daysBetweenInstantAndDate(booking.created_at, booking.start_date);
      if (lead != null && lead >= 0) {
        leadSum += lead;
        leadCount += 1;
      }

      const vehicleId = booking.vehicle_id || "unknown";
      const vehicleLabel = booking.vehicles
        ? [
            booking.vehicles.name,
            booking.vehicles.internal_number,
            booking.vehicles.license_plate,
          ]
            .filter(Boolean)
            .join(" · ")
        : "Unbekanntes Fahrzeug";
      const current = perVehicleMap.get(vehicleId) ?? {
        label: vehicleLabel,
        rentalCount: 0,
        rentalDays: 0,
        revenueGross: 0,
      };
      current.rentalCount += 1;
      current.rentalDays += nights;
      if (Number.isFinite(price)) current.revenueGross += price;
      perVehicleMap.set(vehicleId, current);
    }
  }

  // Fahrzeuge ohne Buchungen trotzdem listen
  for (const vehicle of vehicles) {
    if (perVehicleMap.has(vehicle.id)) continue;
    perVehicleMap.set(vehicle.id, {
      label: [vehicle.name, vehicle.internal_number, vehicle.license_plate]
        .filter(Boolean)
        .join(" · "),
      rentalCount: 0,
      rentalDays: 0,
      revenueGross: 0,
    });
  }

  const perVehicle: VehicleAnalyticsRow[] = [...perVehicleMap.entries()]
    .map(([key, row]) => ({
      key,
      label: row.label,
      rentalCount: row.rentalCount,
      rentalDays: row.rentalDays,
      revenueGross: Math.round(row.revenueGross * 100) / 100,
      revenueNet: grossToNet(row.revenueGross),
    }))
    .sort((a, b) => b.revenueNet - a.revenueNet || b.rentalDays - a.rentalDays);

  const revenueNetByMonth = revenueByMonth.map((row) => ({
    ...row,
    value: grossToNet(row.value),
  }));
  const revenueTotalNet = grossToNet(revenueTotalGross);

  for (const row of conversionByMonth) {
    const base = row.inquiries + row.confirmed;
    row.value =
      base > 0 ? Math.round((row.confirmed / base) * 1000) / 10 : 0;
  }
  for (const row of cancelRateByMonth) {
    row.value =
      row.total > 0
        ? Math.round((row.cancelled / row.total) * 1000) / 10
        : 0;
  }

  for (const inquiry of inquiries) {
    bump(
      renterInquiriesByMonth,
      berlinYearMonthFromInstant(inquiry.created_at),
    );
  }

  for (const review of reviews) {
    bump(reviewsByMonth, berlinYearMonthFromInstant(review.created_at));
  }

  const topCategories: NamedCount[] = [...categoryMap.entries()]
    .map(([key, value]) => ({
      key,
      label:
        key in MIETKLASSE_MODEL_LABELS
          ? `${key} · ${MIETKLASSE_MODEL_LABELS[key as MietklasseCode]}`
          : key === "offen"
            ? "Ohne Klasse"
            : key,
      value,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  const sources: NamedCount[] = [...sourceMap.entries()]
    .map(([key, value]) => ({
      key,
      label: SOURCE_LABELS[key] ?? key,
      value,
    }))
    .sort((a, b) => b.value - a.value);

  const inquiryTypeMap = new Map<string, number>();
  for (const inquiry of inquiries) {
    inquiryTypeMap.set(
      inquiry.inquiry_type,
      (inquiryTypeMap.get(inquiry.inquiry_type) ?? 0) + 1,
    );
  }
  const renterInquiriesByType: NamedCount[] = [...inquiryTypeMap.entries()]
    .map(([key, value]) => ({
      key,
      label: INQUIRY_TYPE_LABELS[key] ?? key,
      value,
    }))
    .sort((a, b) => b.value - a.value);

  const damageStatusMap = new Map<string, number>();
  const damageKindMap = new Map<string, number>();
  for (const report of damages) {
    damageStatusMap.set(
      report.status,
      (damageStatusMap.get(report.status) ?? 0) + 1,
    );
    damageKindMap.set(report.kind, (damageKindMap.get(report.kind) ?? 0) + 1);
  }

  const settings = paymentSettingsFromMap(rentalSettingsMap(settingsRows));
  let open = 0;
  let overdue = 0;
  for (const booking of bookings) {
    if (isCancelled(booking)) continue;
    const schedule = buildBookingPaymentSchedule(booking, settings, today);
    if (!bookingHasOpenPayments(schedule)) continue;
    open += 1;
    if (bookingHasOverduePayments(schedule)) overdue += 1;
  }

  const ratingSum = reviews.reduce((sum, row) => sum + row.rating, 0);
  const stammkunden = customers.filter((c) => c.is_stammkunde).length;
  const fleetSize = vehicles.length;

  const occupancyByMonth = rentalNightsByMonth.map((row) => {
    const [y, m] = row.month.split("-").map(Number);
    const daysInMonth =
      y && m ? new Date(Date.UTC(y, m, 0)).getUTCDate() : 30;
    const capacity = Math.max(1, fleetSize) * daysInMonth;
    return {
      month: row.month,
      label: row.label,
      value:
        fleetSize === 0
          ? 0
          : Math.round((row.value / capacity) * 1000) / 10,
    };
  });

  return {
    generatedAt: today,
    months,
    vatRate: RENTAL_VAT_RATE,
    bookingInquiriesByMonth,
    bookingsCreatedByMonth,
    departuresByMonth,
    conversionByMonth,
    cancelRateByMonth,
    revenueByMonth,
    revenueNetByMonth,
    topCategories,
    sources,
    avgRentalNights:
      nightsCount > 0
        ? Math.round((nightsSum / nightsCount) * 10) / 10
        : null,
    rentalNightsByMonth,
    occupancyByMonth,
    fleetSize,
    openPayments: { open, overdue },
    damagesByStatus: [...damageStatusMap.entries()]
      .map(([key, value]) => ({
        key,
        label: DAMAGE_STATUS_LABELS[key] ?? key,
        value,
      }))
      .sort((a, b) => b.value - a.value),
    damagesByKind: [...damageKindMap.entries()]
      .map(([key, value]) => ({
        key,
        label: DAMAGE_KIND_LABELS[key] ?? key,
        value,
      }))
      .sort((a, b) => b.value - a.value),
    reviews: {
      average:
        reviews.length > 0
          ? Math.round((ratingSum / reviews.length) * 10) / 10
          : null,
      count: reviews.length,
      byMonth: reviewsByMonth,
      googleRedirects: reviews.filter((r) => r.redirected_to_google).length,
    },
    renterInquiriesByMonth,
    renterInquiriesByType,
    referrals: {
      codes: referrals.length,
      redemptions: referrals.reduce(
        (sum, row) => sum + (row.times_redeemed ?? 0),
        0,
      ),
    },
    customers: {
      total: customers.length,
      stammkunden,
      stammkundenShare:
        customers.length > 0
          ? Math.round((stammkunden / customers.length) * 1000) / 10
          : null,
    },
    avgLeadDays:
      leadCount > 0 ? Math.round((leadSum / leadCount) * 10) / 10 : null,
    perVehicle,
    kpis: {
      revenueTotalGross: Math.round(revenueTotalGross * 100) / 100,
      revenueTotalNet,
      revenueTotal: revenueTotalNet,
      activeConfirmed: bookings.filter(
        (b) =>
          isConfirmedLike(b) &&
          b.start_date <= today &&
          b.end_date >= today &&
          !b.returned_at,
      ).length,
      openBookingInquiries: bookings.filter(isBookingInquiry).length,
      openRenterInquiries: inquiries.filter((i) => i.status !== "erledigt")
        .length,
      rentalDaysTotal,
    },
  };
}
