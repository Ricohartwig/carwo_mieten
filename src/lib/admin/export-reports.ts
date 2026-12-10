import {
  bookingHasOpenPayments,
  bookingHasOverduePayments,
  buildBookingPaymentSchedule,
  paymentSettingsFromMap,
  type BookingPaymentInstallment,
} from "@/lib/admin/booking-payments";
import {
  getOccupancyPlanData,
  listBookings,
  listDamageReports,
  listOpenDamageReports,
  listRentalSettings,
  listTodaysDepartures,
  rentalSettingsMap,
  type BookingListItem,
  type DamageReportWithRelations,
  type OccupancyBooking,
  type OccupancyVehicle,
} from "@/lib/admin/data";
import { occupancyRange } from "@/lib/admin/occupancy-range";
import { berlinTodayIsoDate, formatDateDe } from "@/lib/utils/format";
import { connection } from "next/server";

export type OccupancyExport = {
  dateLabel: string;
  rangeStart: string;
  rangeEnd: string;
  vehicles: OccupancyVehicle[];
  bookings: OccupancyBooking[];
};

export async function loadOccupancyExport(
  monthIso?: string,
): Promise<OccupancyExport> {
  await connection();
  const today = berlinTodayIsoDate();
  const anchor = monthIso && /^\d{4}-\d{2}/.test(monthIso)
    ? `${monthIso.slice(0, 7)}-01`
    : `${today.slice(0, 7)}-01`;
  const { start, end } = occupancyRange("month", anchor);
  const { vehicles, bookings } = await getOccupancyPlanData({
    rangeStart: start,
    rangeEnd: end,
  });
  return {
    dateLabel: formatDateDe(anchor).replace(/\.\d{2}\./, "."),
    rangeStart: start,
    rangeEnd: end,
    vehicles,
    bookings,
  };
}

export type RevenueExportRow = {
  booking: BookingListItem;
  rentalPrice: number | null;
};

export async function loadRevenueExport(): Promise<{
  today: string;
  rows: RevenueExportRow[];
  total: number;
}> {
  await connection();
  const today = berlinTodayIsoDate();
  const bookings = await listBookings();
  const rows = bookings
    .filter((b) => b.booking_status !== "storniert")
    .map((booking) => ({
      booking,
      rentalPrice:
        booking.rental_price == null
          ? null
          : Number(booking.rental_price),
    }));
  const total = rows.reduce(
    (sum, row) => sum + (row.rentalPrice ?? 0),
    0,
  );
  return { today, rows, total: Math.round(total * 100) / 100 };
}

export type DamageExport = {
  today: string;
  openOnly: boolean;
  reports: DamageReportWithRelations[];
};

export async function loadDamageExport(
  openOnly = true,
): Promise<DamageExport> {
  await connection();
  const today = berlinTodayIsoDate();
  const reports = openOnly
    ? await listOpenDamageReports()
    : await listDamageReports();
  return { today, openOnly, reports };
}

export type OpenPaymentExportRow = {
  booking: BookingListItem;
  schedule: BookingPaymentInstallment[];
  overdue: boolean;
};

export async function loadOpenPaymentsExport(): Promise<{
  today: string;
  rows: OpenPaymentExportRow[];
}> {
  await connection();
  const today = berlinTodayIsoDate();
  const [bookings, settingsRows] = await Promise.all([
    listBookings(),
    listRentalSettings(),
  ]);
  const settings = paymentSettingsFromMap(rentalSettingsMap(settingsRows));
  const rows: OpenPaymentExportRow[] = [];

  for (const booking of bookings) {
    if (booking.booking_status === "storniert") continue;
    const schedule = buildBookingPaymentSchedule(booking, settings, today);
    if (!bookingHasOpenPayments(schedule)) continue;
    rows.push({
      booking,
      schedule: schedule.filter((item) => !item.isPaid),
      overdue: bookingHasOverduePayments(schedule),
    });
  }

  rows.sort((a, b) => {
    if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
    return a.booking.start_date.localeCompare(b.booking.start_date);
  });

  return { today, rows };
}

export async function loadDeparturesCountToday(): Promise<number> {
  const list = await listTodaysDepartures();
  return list.length;
}
