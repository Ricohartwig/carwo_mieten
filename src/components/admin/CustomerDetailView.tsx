"use client";

import {
  applyContactFromBookingsAction,
  deleteCustomerAction,
} from "@/app/admin/(panel)/customers/actions";
import { CustomerForm } from "@/components/admin/CustomerForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { CustomerDetail } from "@/lib/admin/data";
import { BOOKING_LIFECYCLE_LABELS } from "@/lib/admin/booking-payments";
import {
  formatDateDe,
  formatDateRangeDe,
  formatEuro,
} from "@/lib/utils/format";
import type { BookingLifecycleStatus } from "@/types/database";
import { Mail, Phone, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type Props = {
  customer: CustomerDetail;
};

function completeness(customer: CustomerDetail): {
  percent: number;
  missing: string[];
} {
  const checks: Array<{ ok: boolean; label: string }> = [
    { ok: Boolean(customer.email?.trim()), label: "E-Mail" },
    { ok: Boolean(customer.phone?.trim()), label: "Telefon" },
    {
      ok: Boolean(customer.street?.trim() && customer.city?.trim()),
      label: "Adresse",
    },
    { ok: Boolean(customer.date_of_birth), label: "Geburtsdatum" },
    {
      ok: Boolean(customer.drivers_license_number?.trim()),
      label: "Führerschein",
    },
  ];
  const okCount = checks.filter((c) => c.ok).length;
  return {
    percent: Math.round((okCount / checks.length) * 100),
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
}

export function CustomerDetailView({ customer }: Props) {
  const router = useRouter();
  const [pendingDelete, setPendingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contactMsg, setContactMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const profile = useMemo(() => completeness(customer), [customer]);
  const hasContactSuggestion =
    Boolean(customer.contact_suggestions.email) ||
    Boolean(customer.contact_suggestions.phone);

  const todayIso = useMemo(() => {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Berlin",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  }, []);

  const upcomingBookings = useMemo(
    () =>
      customer.bookings
        .filter(
          (b) => b.start_date >= todayIso && b.booking_status !== "storniert",
        )
        .sort((a, b) => a.start_date.localeCompare(b.start_date)),
    [customer.bookings, todayIso],
  );
  const pastBookings = useMemo(
    () =>
      customer.bookings
        .filter((b) => b.start_date < todayIso)
        .sort((a, b) => b.start_date.localeCompare(a.start_date)),
    [customer.bookings, todayIso],
  );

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

  function applyContact() {
    setContactMsg(null);
    startTransition(async () => {
      const result = await applyContactFromBookingsAction(customer.id);
      if (result.error) {
        setContactMsg(result.error);
        return;
      }
      setContactMsg(result.success ?? "Übernommen.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {customer.is_stammkunde ? (
                <Badge tone="accent">Stammkunde</Badge>
              ) : (
                <Badge tone="neutral">Neukunde / Einmalmieter</Badge>
              )}
              <Badge tone={profile.percent >= 80 ? "success" : "warning"}>
                Profil {profile.percent}%
              </Badge>
            </div>
            <p className="text-sm text-slate-600">
              {customer.confirmed_booking_count} bestätigte Buchung
              {customer.confirmed_booking_count === 1 ? "" : "en"}
              {customer.next_booking
                ? ` · nächste Reise ${formatDateDe(customer.next_booking.start_date)}`
                : customer.last_booking
                  ? ` · zuletzt ${formatDateDe(customer.last_booking.start_date)}`
                  : ""}
            </p>
            {profile.missing.length > 0 ? (
              <p className="text-sm text-orange-800">
                Fehlt noch: {profile.missing.join(", ")}
              </p>
            ) : (
              <p className="text-sm text-emerald-800">Stammdaten vollständig.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {customer.email ? (
              <a
                href={`mailto:${customer.email}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Mail className="h-4 w-4" />
                E-Mail
              </a>
            ) : null}
            {customer.phone ? (
              <a
                href={`tel:${customer.phone.replace(/\s+/g, "")}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Phone className="h-4 w-4" />
                Anrufen
              </a>
            ) : null}
            <Link
              href={`/admin/bookings/new?customer=${customer.id}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
            >
              + Buchung
            </Link>
          </div>
        </div>

        {hasContactSuggestion ? (
          <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
            <p className="inline-flex items-center gap-1.5 font-semibold">
              <Sparkles className="h-4 w-4" />
              Kontaktdaten in Buchung gefunden
              {customer.contact_suggestions.source_booking_number
                ? ` (${customer.contact_suggestions.source_booking_number})`
                : ""}
            </p>
            <p className="mt-1 text-sky-900/90">
              {[
                customer.contact_suggestions.email
                  ? `E-Mail: ${customer.contact_suggestions.email}`
                  : null,
                customer.contact_suggestions.phone
                  ? `Telefon: ${customer.contact_suggestions.phone}`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {contactMsg ? (
              <p className="mt-2 text-sky-900" role="status">
                {contactMsg}
              </p>
            ) : null}
            <Button
              type="button"
              className="mt-3"
              disabled={isPending}
              onClick={applyContact}
            >
              {isPending ? "Übernehmen…" : "In Stammdaten übernehmen"}
            </Button>
          </div>
        ) : null}

        {customer.notes ? (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <p className="font-semibold">Interne Notiz</p>
            <p className="mt-1 whitespace-pre-wrap">{customer.notes}</p>
          </div>
        ) : null}
      </section>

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
              {upcomingBookings.length > 0
                ? ` · ${upcomingBookings.length} geplant`
                : ""}
            </p>
          </div>
        </div>

        {customer.bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-500">
            Noch keine Buchungen. Lege eine neue an oder verknüpfe bestehende.
          </div>
        ) : (
          <div className="space-y-5">
            {upcomingBookings.length > 0 ? (
              <BookingGroup title="Geplant / unterwegs" bookings={upcomingBookings} />
            ) : null}
            {pastBookings.length > 0 ? (
              <BookingGroup title="Vergangen" bookings={pastBookings} />
            ) : null}
          </div>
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

function BookingGroup({
  title,
  bookings,
}: {
  title: string;
  bookings: CustomerDetail["bookings"];
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {bookings.map((booking) => {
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
    </div>
  );
}
