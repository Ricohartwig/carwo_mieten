"use client";

import {
  createCustomerFromOrphanBookingAction,
  linkBookingToCustomerAction,
} from "@/app/admin/(panel)/customers/actions";
import type { OrphanBookingRow } from "@/lib/admin/data";
import { BOOKING_LIFECYCLE_LABELS } from "@/lib/admin/booking-payments";
import { formatDateRangeDe } from "@/lib/utils/format";
import type { BookingLifecycleStatus } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { Link2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  bookings: OrphanBookingRow[];
};

export function OrphanBookingsPanel({ bookings }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (bookings.length === 0) return null;

  function run(
    bookingId: string,
    action: () => Promise<{ error?: string; success?: string; customerId?: string }>,
  ) {
    setMessage(null);
    setBusyId(bookingId);
    startTransition(async () => {
      const result = await action();
      setBusyId(null);
      if (result.error) {
        setMessage(result.error);
        return;
      }
      setMessage(result.success ?? "Erledigt.");
      if (result.customerId) {
        router.push(`/admin/customers/${result.customerId}`);
        return;
      }
      router.refresh();
    });
  }

  return (
    <section className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
      <div>
        <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
          <Link2 className="h-4 w-4 text-sky-700" />
          Buchungen ohne Mieter-Profil
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Noch nicht im CRM verknüpft. Bestehenden Mieter zuordnen oder aus der
          Buchung anlegen (E-Mail/Telefon werden mitübernommen).
        </p>
      </div>

      {message ? (
        <p className="rounded-xl bg-white px-3 py-2 text-sm text-slate-800" role="status">
          {message}
        </p>
      ) : null}

      <ul className="space-y-2">
        {bookings.map((booking) => {
          const statusLabel =
            BOOKING_LIFECYCLE_LABELS[
              booking.booking_status as BookingLifecycleStatus
            ] ?? booking.booking_status;
          const isBusy = pending && busyId === booking.id;
          return (
            <li
              key={booking.id}
              className="flex flex-col gap-3 rounded-xl border border-sky-200/80 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-semibold text-slate-900">
                  {booking.customer_name}
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    {booking.booking_number} · {statusLabel}
                  </span>
                </p>
                <p className="text-sm text-slate-600">
                  {formatDateRangeDe(booking.start_date, booking.end_date)}
                  {booking.customer_email ? ` · ${booking.customer_email}` : ""}
                  {booking.customer_phone ? ` · ${booking.customer_phone}` : ""}
                </p>
                {booking.suggested_customer ? (
                  <p className="text-xs text-sky-800">
                    Vorschlag:{" "}
                    <Link
                      href={`/admin/customers/${booking.suggested_customer.id}`}
                      className="font-semibold underline-offset-2 hover:underline"
                    >
                      {booking.suggested_customer.name}
                    </Link>{" "}
                    (gleiche E-Mail/Telefon)
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {booking.suggested_customer ? (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pending}
                    onClick={() =>
                      run(booking.id, () =>
                        linkBookingToCustomerAction(
                          booking.id,
                          booking.suggested_customer!.id,
                        ),
                      )
                    }
                  >
                    {isBusy ? "…" : "Vorschlag verknüpfen"}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    run(booking.id, () =>
                      createCustomerFromOrphanBookingAction(booking.id),
                    )
                  }
                >
                  <UserPlus className="mr-1.5 h-4 w-4" />
                  {isBusy ? "…" : "Als Mieter anlegen"}
                </Button>
                <Link
                  href={`/admin/bookings/${booking.id}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Buchung
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
