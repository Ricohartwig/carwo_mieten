"use client";

import { deleteBookingAction } from "@/app/admin/(panel)/bookings/actions";
import { CopyCodeButton } from "@/components/admin/CopyCodeButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { BookingListItem } from "@/lib/admin/data";
import { cn } from "@/lib/utils/cn";
import {
  bookingStatusTone,
  formatDateRangeDe,
  type BookingStatus,
} from "@/lib/utils/format";
import {
  ClipboardCheck,
  MailWarning,
  Pencil,
  Printer,
  Search,
  StickyNote,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

type StatusTab = "Alle" | BookingStatus;

const STATUS_TABS: StatusTab[] = ["Alle", "Aktiv", "Geplant", "Beendet"];

function hasAdminNotes(notes: string | null | undefined): boolean {
  return Boolean(notes?.trim());
}

function previewAdminNotes(notes: string | null | undefined, max = 72): string {
  const text = String(notes ?? "").trim().replace(/\s+/g, " ");
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

type Props = {
  bookings: BookingListItem[];
};

export function BookingList({ bookings }: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusTab>("Alle");
  const [pendingDelete, setPendingDelete] = useState<BookingListItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const counts = useMemo(() => {
    const base = { Alle: bookings.length, Aktiv: 0, Geplant: 0, Beendet: 0 };
    for (const booking of bookings) {
      base[booking.status] += 1;
    }
    return base;
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (status !== "Alle" && booking.status !== status) return false;
      if (!q) return true;
      const vehicle = booking.vehicles;
      const haystack = [
        booking.customer_name,
        booking.booking_number,
        booking.access_code,
        booking.admin_notes,
        vehicle?.name,
        vehicle?.internal_number,
        vehicle?.license_plate,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [bookings, query, status]);

  function confirmDelete() {
    if (!pendingDelete) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteBookingAction(pendingDelete.id);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setPendingDelete(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Suche Mieter, Buchungsnr., Code, Fahrzeug, Notiz…"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </div>
        <Link
          href="/admin/bookings/new"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
        >
          + Neue Vermietung anlegen
        </Link>
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatus(tab)}
            className={cn(
              "min-h-11 shrink-0 rounded-xl border px-3 text-sm font-semibold",
              status === tab
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700",
            )}
          >
            {tab}
            <span className="ml-2 text-xs opacity-70">{counts[tab]}</span>
          </button>
        ))}
      </div>

      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      ) : null}

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-600">
          Keine Vermietungen gefunden.
        </p>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white lg:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Buchung</th>
                  <th className="px-4 py-3 font-semibold">Mieter</th>
                  <th className="px-4 py-3 font-semibold">Fahrzeug</th>
                  <th className="px-4 py-3 font-semibold">Zeitraum</th>
                  <th className="px-4 py-3 font-semibold">Notiz</th>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((booking) => (
                  <tr key={booking.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone={bookingStatusTone(booking.status)}>
                          {booking.status}
                        </Badge>
                        {booking.returned_at ? (
                          <Badge tone="success">Rücknahme</Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {booking.booking_number}
                    </td>
                    <td className="px-4 py-3">
                      <div>{booking.customer_name}</div>
                      {!booking.customer_email ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-800">
                          <MailWarning className="h-3.5 w-3.5" />
                          E-Mail fehlt
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">
                        {booking.vehicles?.name ?? "–"}
                      </div>
                      <div className="text-xs text-slate-500">
                        {[booking.vehicles?.internal_number, booking.vehicles?.license_plate]
                          .filter(Boolean)
                          .join(" · ") || "–"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatDateRangeDe(booking.start_date, booking.end_date)}
                    </td>
                    <td className="px-4 py-3">
                      {hasAdminNotes(booking.admin_notes) ? (
                        <div className="flex max-w-[14rem] items-start gap-1.5 text-slate-700">
                          <StickyNote
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                            aria-hidden
                          />
                          <span
                            className="line-clamp-2 text-xs leading-snug"
                            title={String(booking.admin_notes).trim()}
                          >
                            {previewAdminNotes(booking.admin_notes)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">–</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <code className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-sm font-semibold tracking-wider text-slate-900">
                          {booking.access_code}
                        </code>
                        <CopyCodeButton code={booking.access_code} className="min-h-9 px-2.5 text-xs" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/admin/print/${booking.id}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Drucken
                        </Link>
                        <Link
                          href={`/admin/bookings/${booking.id}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Bearbeiten
                        </Link>
                        <Link
                          href={`/admin/bookings/${booking.id}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          Rücknahme
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(booking)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Löschen
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="grid gap-4 lg:hidden">
            {filtered.map((booking) => (
              <li
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{booking.booking_number}</p>
                    <p className="mt-0.5 text-sm text-slate-600">{booking.customer_name}</p>
                    {!booking.customer_email ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-800">
                        <MailWarning className="h-3.5 w-3.5" />
                        E-Mail fehlt – für Impulse/Mails nötig
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone={bookingStatusTone(booking.status)}>
                      {booking.status}
                    </Badge>
                    {booking.returned_at ? (
                      <Badge tone="success">Rücknahme</Badge>
                    ) : null}
                  </div>
                </div>
                <p className="mt-3 text-sm font-medium text-slate-900">
                  {booking.vehicles?.name ?? "–"}
                </p>
                <p className="text-xs text-slate-500">
                  {[booking.vehicles?.internal_number, booking.vehicles?.license_plate]
                    .filter(Boolean)
                    .join(" · ") || "–"}
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  {formatDateRangeDe(booking.start_date, booking.end_date)}
                </p>
                {hasAdminNotes(booking.admin_notes) ? (
                  <p
                    className="mt-3 flex items-start gap-1.5 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-snug text-amber-950"
                    title={String(booking.admin_notes).trim()}
                  >
                    <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span>
                      <span className="font-semibold">Interne Notiz: </span>
                      {previewAdminNotes(booking.admin_notes, 96)}
                    </span>
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <code className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-sm font-semibold tracking-wider">
                    {booking.access_code}
                  </code>
                  <CopyCodeButton code={booking.access_code} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/admin/print/${booking.id}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"
                  >
                    <Printer className="h-4 w-4" />
                    Drucken
                  </Link>
                  <Link
                    href={`/admin/bookings/${booking.id}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"
                  >
                    <Pencil className="h-4 w-4" />
                    Bearbeiten
                  </Link>
                  <Link
                    href={`/admin/bookings/${booking.id}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    Rücknahme
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(booking)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 text-sm font-semibold text-rose-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => (!isPending ? setPendingDelete(null) : undefined)}
        title="Vermietung löschen?"
      >
        <p className="text-sm text-slate-600">
          Buchung{" "}
          <strong>{pendingDelete?.booking_number}</strong> von{" "}
          <strong>{pendingDelete?.customer_name}</strong> wirklich löschen? Der
          Freischaltcode wird ungültig.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button
            variant="secondary"
            disabled={isPending}
            onClick={() => setPendingDelete(null)}
          >
            Abbrechen
          </Button>
          <Button variant="danger" disabled={isPending} onClick={confirmDelete}>
            {isPending ? "Löschen…" : "Endgültig löschen"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
