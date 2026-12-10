"use client";

import { sendPaymentReminderAction } from "@/app/admin/(panel)/bookings/actions";
import { Button } from "@/components/ui/Button";
import {
  buildBookingPaymentSchedule,
  type BookingPaymentKind,
  type PaymentScheduleSettings,
} from "@/lib/admin/booking-payments";
import type { Booking } from "@/types/database";
import { formatDateDe, formatEuro } from "@/lib/utils/format";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type Props = {
  booking: Pick<
    Booking,
    | "id"
    | "customer_email"
    | "customer_name"
    | "booking_number"
    | "start_date"
    | "rental_price"
    | "signed_at"
    | "created_at"
    | "down_payment_paid_at"
    | "balance_paid_at"
    | "deposit_paid_at"
    | "booking_status"
  >;
  paymentSettings: PaymentScheduleSettings;
};

export function PaymentReminderButtons({
  booking,
  paymentSettings,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openItems = useMemo(
    () =>
      buildBookingPaymentSchedule(booking, paymentSettings).filter(
        (item) => !item.isPaid,
      ),
    [booking, paymentSettings],
  );

  if (!booking.customer_email) {
    return (
      <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
        Für eine Erinnerungsmail fehlt die Kunden-E-Mail.
      </p>
    );
  }

  if (openItems.length === 0) {
    return (
      <p className="text-sm text-slate-600">Keine offenen Posten.</p>
    );
  }

  function send(kind: BookingPaymentKind) {
    setMessage(null);
    setError(null);
    startTransition(async () => {
      const result = await sendPaymentReminderAction(booking.id, kind);
      if (result.error) setError(result.error);
      else {
        setMessage(result.success ?? "Erinnerung gesendet.");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-800">
        Zahlungserinnerung an {booking.customer_email}
      </p>
      <ul className="space-y-2">
        {openItems.map((item) => (
          <li
            key={item.kind}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
          >
            <div className="text-sm text-slate-800">
              <span className="font-semibold">{item.label}</span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {item.amount == null ? "Betrag offen" : formatEuro(item.amount)}
                {item.dueDate ? ` · fällig ${formatDateDe(item.dueDate)}` : ""}
                {item.isOverdue ? " · überfällig" : ""}
              </span>
            </div>
            <Button
              type="button"
              size="md"
              variant="secondary"
              disabled={pending}
              onClick={() => send(item.kind)}
            >
              Erinnerung senden
            </Button>
          </li>
        ))}
      </ul>
      {message ? (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
