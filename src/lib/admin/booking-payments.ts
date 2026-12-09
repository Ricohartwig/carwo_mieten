import { berlinTodayIsoDate } from "@/lib/utils/format";
import type { Booking, BookingLifecycleStatus } from "@/types/database";

export type BookingPaymentKind =
  | "down_payment"
  | "balance"
  | "deposit";

export const BOOKING_LIFECYCLE_LABELS: Record<
  BookingLifecycleStatus,
  string
> = {
  anfrage: "Anfrage",
  confirmed: "Bestätigt",
  storniert: "Storniert",
};

export type PaymentScheduleSettings = {
  depositEur: number;
  downPaymentEur: number;
  downPaymentDueDaysAfterSignature: number;
  balanceDueDaysBeforeStart: number;
};

export type BookingPaymentInstallment = {
  kind: BookingPaymentKind;
  label: string;
  amount: number | null;
  dueDate: string | null;
  paidAt: string | null;
  isPaid: boolean;
  isOverdue: boolean;
  isDue: boolean;
};

function parseIsoDateOnly(value: string | null | undefined): string | null {
  if (!value) return null;
  const raw = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1, d!));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function paymentSettingsFromMap(
  settings: Record<string, string>,
): PaymentScheduleSettings {
  const num = (key: string, fallback: number) => {
    const raw = String(settings[key] ?? "").trim().replace(",", ".");
    if (!raw) return fallback;
    const n = Number.parseFloat(raw);
    return Number.isFinite(n) ? n : fallback;
  };
  const int = (key: string, fallback: number) => {
    const n = Math.round(num(key, fallback));
    return Number.isFinite(n) ? n : fallback;
  };

  return {
    depositEur: Math.max(0, num("deposit_eur", 2000)),
    downPaymentEur: Math.max(0, num("down_payment_eur", 300)),
    downPaymentDueDaysAfterSignature: Math.max(
      0,
      int("down_payment_due_days_after_signature", 2),
    ),
    balanceDueDaysBeforeStart: Math.max(
      0,
      int("balance_due_days_before_start", 30),
    ),
  };
}

export function buildBookingPaymentSchedule(
  booking: Pick<
    Booking,
    | "start_date"
    | "rental_price"
    | "signed_at"
    | "created_at"
    | "down_payment_paid_at"
    | "balance_paid_at"
    | "deposit_paid_at"
    | "booking_status"
  >,
  settings: PaymentScheduleSettings,
  today = berlinTodayIsoDate(),
): BookingPaymentInstallment[] {
  if (booking.booking_status === "storniert") return [];

  const signatureDate =
    parseIsoDateOnly(booking.signed_at) ??
    parseIsoDateOnly(booking.created_at);
  const startDate = parseIsoDateOnly(booking.start_date);

  const downDue = signatureDate
    ? addDaysIso(signatureDate, settings.downPaymentDueDaysAfterSignature)
    : null;
  const balanceDue = startDate
    ? addDaysIso(startDate, -settings.balanceDueDaysBeforeStart)
    : null;
  const depositDue = startDate;

  const rentalPrice =
    booking.rental_price != null && Number.isFinite(Number(booking.rental_price))
      ? Number(booking.rental_price)
      : null;
  const balanceAmount =
    rentalPrice == null
      ? null
      : Math.max(0, rentalPrice - settings.downPaymentEur);

  const items: BookingPaymentInstallment[] = [
    {
      kind: "down_payment",
      label: "Anzahlung",
      amount: settings.downPaymentEur,
      dueDate: downDue,
      paidAt: booking.down_payment_paid_at,
      isPaid: Boolean(booking.down_payment_paid_at),
      isOverdue: false,
      isDue: false,
    },
    {
      kind: "balance",
      label: "Restzahlung",
      amount: balanceAmount,
      dueDate: balanceDue,
      paidAt: booking.balance_paid_at,
      isPaid: Boolean(booking.balance_paid_at),
      isOverdue: false,
      isDue: false,
    },
    {
      kind: "deposit",
      label: "Kaution",
      amount: settings.depositEur,
      dueDate: depositDue,
      paidAt: booking.deposit_paid_at,
      isPaid: Boolean(booking.deposit_paid_at),
      isOverdue: false,
      isDue: false,
    },
  ];

  return items.map((item) => {
    const due = item.dueDate;
    const isDue = Boolean(due && due <= today && !item.isPaid);
    const isOverdue = Boolean(due && due < today && !item.isPaid);
    return { ...item, isDue, isOverdue };
  });
}

export function bookingHasOpenPayments(
  schedule: BookingPaymentInstallment[],
): boolean {
  return schedule.some((item) => !item.isPaid);
}

export function bookingHasOverduePayments(
  schedule: BookingPaymentInstallment[],
): boolean {
  return schedule.some((item) => item.isOverdue);
}

export function paymentKindColumn(
  kind: BookingPaymentKind,
):
  | "down_payment_paid_at"
  | "balance_paid_at"
  | "deposit_paid_at" {
  switch (kind) {
    case "down_payment":
      return "down_payment_paid_at";
    case "balance":
      return "balance_paid_at";
    case "deposit":
      return "deposit_paid_at";
  }
}
