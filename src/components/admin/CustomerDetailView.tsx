"use client";

import { deleteCustomerAction } from "@/app/admin/(panel)/customers/actions";
import { CustomerForm } from "@/components/admin/CustomerForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { CustomerDetail } from "@/lib/admin/data";
import {
  BOOKING_LIFECYCLE_LABELS,
} from "@/lib/admin/booking-payments";
import { formatDateRangeDe, formatEuro } from "@/lib/utils/format";
import type { BookingLifecycleStatus } from "@/types/database";
import Link from "next/link";
import { useState, useTransition } from "react";

type Props = {
  customer: CustomerDetail;
};

export function CustomerDetailView({ customer }: Props) {
  const [pendingDelete, setPendingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function confirmDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteCustomerAction(customer.id);
      if (result?.error) {
        setError(result.error);
        setPendingDelete(false);
      }
    });
  }

  return (
    <div className="space-y-8">
      <CustomerForm customer={customer} />

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
              Buchungen
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {customer.bookings.length} verknüpfte Vermietung
              {customer.bookings.length === 1 ? "" : "en"}
            </p>
          </div>
          <Link
            href={`/admin/bookings/new?customer=${customer.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
          >
            + Buchung für diesen Mieter
          </Link>
        </div>

        {customer.bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-500">
            Noch keine Buchungen. Lege eine neue an oder verknüpfe bestehende.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {customer.bookings.map((booking) => {
              const statusLabel =
                BOOKING_LIFECYCLE_LABELS[
                  booking.booking_status as BookingLifecycleStatus
                ] ?? booking.booking_status;
              return (
                <li key={booking.id}>
                  <Link
                    href={`/admin/bookings/${booking.id}`}
                    className="flex flex-col gap-1 px-4 py-3.5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {booking.booking_number}
                        <span className="ml-2 text-sm font-normal text-slate-500">
                          {statusLabel}
                        </span>
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {formatDateRangeDe(booking.start_date, booking.end_date)}
                        {booking.vehicles?.name
                          ? ` · ${booking.vehicles.name}`
                          : ""}
                      </p>
                    </div>
                    <span className="text-sm font-medium tabular-nums text-slate-700">
                      {formatEuro(booking.rental_price)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="rounded-2xl border border-red-100 bg-red-50/50 p-4">
        <p className="text-sm font-medium text-red-900">Mieter löschen</p>
        <p className="mt-1 text-sm text-red-800/80">
          Nur möglich, wenn keine Buchungen mehr verknüpft sind.
        </p>
        {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
        <Button
          type="button"
          variant="danger"
          className="mt-3"
          disabled={isPending || customer.bookings.length > 0}
          onClick={() => setPendingDelete(true)}
        >
          Mieter löschen
        </Button>
      </div>

      <Modal
        open={pendingDelete}
        onClose={() => setPendingDelete(false)}
        title="Mieter wirklich löschen?"
      >
        <p className="text-sm text-slate-600">
          {customer.name} wird unwiderruflich entfernt.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setPendingDelete(false)}
            disabled={isPending}
          >
            Abbrechen
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={confirmDelete}
            disabled={isPending}
          >
            {isPending ? "Löschen…" : "Löschen"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
