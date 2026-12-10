import {
  type BookingListItem,
  type DamageReportWithRelations,
  listOpenDamageReports,
  listRentalSettings,
  listTodaysDepartures,
  listTodaysReturns,
  rentalSettingsMap,
} from "@/lib/admin/data";
import {
  buildBookingPaymentSchedule,
  bookingHasOverduePayments,
  paymentSettingsFromMap,
  type BookingPaymentInstallment,
} from "@/lib/admin/booking-payments";
import { createAdminClient } from "@/lib/supabase/admin";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import { connection } from "next/server";

export type HeuteProtocolItem = {
  booking: BookingListItem;
  kind: "handover" | "return";
  handoverSignedAt: string | null;
  returnSignedAt: string | null;
};

export type HeutePaymentItem = {
  booking: BookingListItem;
  open: BookingPaymentInstallment[];
  overdue: boolean;
};

export type HeuteCockpitData = {
  today: string;
  departures: BookingListItem[];
  returns: BookingListItem[];
  openProtocols: HeuteProtocolItem[];
  payments: HeutePaymentItem[];
  damages: DamageReportWithRelations[];
};

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

/**
 * Mobile-first Ops-Daten für das „Heute“-Cockpit vor Ort.
 */
export async function loadHeuteCockpitData(): Promise<HeuteCockpitData> {
  await connection();
  const today = berlinTodayIsoDate();

  if (!isSupabaseConfigured()) {
    return {
      today,
      departures: [],
      returns: [],
      openProtocols: [],
      payments: [],
      damages: [],
    };
  }

  const [departures, returns, damages, settingsRows] = await Promise.all([
    listTodaysDepartures(),
    listTodaysReturns(),
    listOpenDamageReports(),
    listRentalSettings(),
  ]);

  const relevantBookings = new Map<string, BookingListItem>();
  for (const booking of [...departures, ...returns]) {
    relevantBookings.set(booking.id, booking);
  }

  const bookingIds = [...relevantBookings.keys()];
  const protocolByBooking = new Map<
    string,
    { handover_signed_at: string | null; return_signed_at: string | null }
  >();

  if (bookingIds.length > 0) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("handover_protocols")
      .select("booking_id, handover_signed_at, return_signed_at")
      .in("booking_id", bookingIds);
    if (error) {
      console.error("loadHeuteCockpitData:protocols", error.message);
    } else {
      for (const row of data ?? []) {
        protocolByBooking.set(String(row.booking_id), {
          handover_signed_at:
            (row.handover_signed_at as string | null) ?? null,
          return_signed_at: (row.return_signed_at as string | null) ?? null,
        });
      }
    }
  }

  const openProtocols: HeuteProtocolItem[] = [];

  for (const booking of departures) {
    if (booking.booking_status === "anfrage") continue;
    const protocol = protocolByBooking.get(booking.id);
    if (!protocol?.handover_signed_at) {
      openProtocols.push({
        booking,
        kind: "handover",
        handoverSignedAt: protocol?.handover_signed_at ?? null,
        returnSignedAt: protocol?.return_signed_at ?? null,
      });
    }
  }

  for (const booking of returns) {
    if (booking.returned_at) continue;
    const protocol = protocolByBooking.get(booking.id);
    if (!protocol?.return_signed_at) {
      openProtocols.push({
        booking,
        kind: "return",
        handoverSignedAt: protocol?.handover_signed_at ?? null,
        returnSignedAt: protocol?.return_signed_at ?? null,
      });
    }
  }

  const settings = paymentSettingsFromMap(rentalSettingsMap(settingsRows));
  const paymentCandidates = [...relevantBookings.values()].filter(
    (booking) => booking.booking_status !== "storniert",
  );
  const payments: HeutePaymentItem[] = [];

  for (const booking of paymentCandidates) {
    const schedule = buildBookingPaymentSchedule(booking, settings, today);
    const open = schedule.filter((item) => !item.isPaid && (item.isDue || item.isOverdue));
    if (open.length === 0) continue;
    payments.push({
      booking,
      open,
      overdue: bookingHasOverduePayments(schedule),
    });
  }

  payments.sort((a, b) => {
    if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
    return a.booking.booking_number.localeCompare(b.booking.booking_number);
  });

  return {
    today,
    departures,
    returns,
    openProtocols,
    payments,
    damages,
  };
}
