"use client";

import {
  deleteBookingAction,
  setBookingLifecycleStatusAction,
  setBookingPaymentPaidAction,
} from "@/app/admin/(panel)/bookings/actions";
import { CopyCodeButton } from "@/components/admin/CopyCodeButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { BookingListItem } from "@/lib/admin/data";
import {
  BOOKING_LIFECYCLE_LABELS,
  bookingHasOpenPayments,
  bookingHasOverduePayments,
  buildBookingPaymentSchedule,
  type BookingPaymentInstallment,
  type BookingPaymentKind,
  type PaymentScheduleSettings,
} from "@/lib/admin/booking-payments";
import { cn } from "@/lib/utils/cn";
import {
  bookingStatusTone,
  formatDateDe,
  formatDateRangeDe,
  formatEuro,
  type BookingStatus,
} from "@/lib/utils/format";
import type { BookingLifecycleStatus } from "@/types/database";
import { mietklasseLabel } from "@/lib/mietklassen";
import {
  ArrowDownUp,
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

type TripTab = "Alle" | BookingStatus;
type LifecycleTab = "Alle" | BookingLifecycleStatus | "offen" | "ueberfaellig";
type ReturnFilter = "Alle" | "offen" | "erledigt";
type SortKey =
  | "start_date"
  | "end_date"
  | "booking_number"
  | "customer_name"
  | "vehicle"
  | "created_at";
type SortDir = "asc" | "desc";

const TRIP_TABS: TripTab[] = ["Alle", "Aktiv", "Geplant", "Beendet"];
const LIFECYCLE_TABS: Array<{ id: LifecycleTab; label: string }> = [
  { id: "Alle", label: "Alle Status" },
  { id: "anfrage", label: "Anfrage" },
  { id: "confirmed", label: "Bestätigt" },
  { id: "storniert", label: "Storniert" },
  { id: "offen", label: "Offene Posten" },
  { id: "ueberfaellig", label: "Überfällig" },
];

const SORT_OPTIONS: Array<{ id: SortKey; label: string }> = [
  { id: "start_date", label: "Abfahrt" },
  { id: "end_date", label: "Rückgabe" },
  { id: "booking_number", label: "Buchungsnr." },
  { id: "customer_name", label: "Mieter" },
  { id: "vehicle", label: "Fahrzeug" },
  { id: "created_at", label: "Angelegt" },
];

function compareText(a: string, b: string) {
  return a.localeCompare(b, "de", { sensitivity: "base", numeric: true });
}

function hasAdminNotes(notes: string | null | undefined): boolean {
  return Boolean(notes?.trim());
}

function previewAdminNotes(notes: string | null | undefined, max = 72): string {
  const text = String(notes ?? "").trim().replace(/\s+/g, " ");
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

function PaymentButtons({
  bookingId,
  schedule,
  disabled,
  onToggle,
}: {
  bookingId: string;
  schedule: BookingPaymentInstallment[];
  disabled: boolean;
  onToggle: (
    bookingId: string,
    kind: BookingPaymentKind,
    paid: boolean,
  ) => void;
}) {
  if (schedule.length === 0) {
    return <span className="text-xs text-slate-400">–</span>;
  }

  return (
    <div className="flex flex-col gap-1.5">
      {schedule.map((item) => (
        <button
          key={item.kind}
          type="button"
          disabled={disabled}
          onClick={() => onToggle(bookingId, item.kind, !item.isPaid)}
          className={cn(
            "inline-flex min-h-8 items-center justify-between gap-2 rounded-lg border px-2.5 text-left text-xs font-semibold",
            item.isPaid
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : item.isOverdue
                ? "border-rose-300 bg-rose-50 text-rose-900"
                : item.isDue
                  ? "border-amber-300 bg-amber-50 text-amber-950"
                  : "border-slate-200 bg-white text-slate-800",
          )}
          title={
            item.dueDate
              ? `Fällig ${formatDateDe(item.dueDate)}${
                  item.isPaid ? " · bezahlt" : ""
                }`
              : item.isPaid
                ? "Bezahlt"
                : "Noch offen"
          }
        >
          <span>
            {item.label}
            {item.amount != null ? ` ${formatEuro(item.amount)}` : ""}
          </span>
          <span className="opacity-80">
            {item.isPaid ? "✓" : item.isOverdue ? "überfällig" : "offen"}
          </span>
        </button>
      ))}
    </div>
  );
}

type Props = {
  bookings: BookingListItem[];
  paymentSettings: PaymentScheduleSettings;
};

export function BookingList({ bookings, paymentSettings }: Props) {
  const [query, setQuery] = useState("");
  const [tripStatus, setTripStatus] = useState<TripTab>("Alle");
  const [lifecycle, setLifecycle] = useState<LifecycleTab>("Alle");
  const [returnFilter, setReturnFilter] = useState<ReturnFilter>("Alle");
  const [vehicleId, setVehicleId] = useState("Alle");
  const [category, setCategory] = useState("Alle");
  const [year, setYear] = useState("Alle");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("start_date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [pendingDelete, setPendingDelete] = useState<BookingListItem | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const enriched = useMemo(
    () =>
      bookings.map((booking) => {
        const schedule = buildBookingPaymentSchedule(
          booking,
          paymentSettings,
        );
        return {
          booking,
          schedule,
          hasOpen: bookingHasOpenPayments(schedule),
          hasOverdue: bookingHasOverduePayments(schedule),
        };
      }),
    [bookings, paymentSettings],
  );

  const vehicleOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const booking of bookings) {
      if (!booking.vehicle_id || !booking.vehicles) continue;
      map.set(
        booking.vehicle_id,
        [
          booking.vehicles.name,
          booking.vehicles.license_plate,
          booking.vehicles.internal_number,
        ]
          .filter(Boolean)
          .join(" · "),
      );
    }
    return [...map.entries()]
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => compareText(a.label, b.label));
  }, [bookings]);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    for (const booking of bookings) {
      if (booking.vehicles?.category) set.add(booking.vehicles.category);
    }
    return [...set].sort(compareText);
  }, [bookings]);

  const yearOptions = useMemo(() => {
    const set = new Set<string>();
    for (const booking of bookings) {
      if (booking.start_date?.length >= 4) set.add(booking.start_date.slice(0, 4));
    }
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [bookings]);

  const tripCounts = useMemo(() => {
    const base = { Alle: bookings.length, Aktiv: 0, Geplant: 0, Beendet: 0 };
    for (const booking of bookings) {
      base[booking.status] += 1;
    }
    return base;
  }, [bookings]);

  const lifecycleCounts = useMemo(() => {
    const base = {
      Alle: bookings.length,
      anfrage: 0,
      confirmed: 0,
      storniert: 0,
      offen: 0,
      ueberfaellig: 0,
    };
    for (const row of enriched) {
      base[row.booking.booking_status] += 1;
      if (row.hasOpen && row.booking.booking_status !== "storniert") {
        base.offen += 1;
      }
      if (row.hasOverdue) base.ueberfaellig += 1;
    }
    return base;
  }, [bookings.length, enriched]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = enriched.filter(({ booking, hasOpen, hasOverdue }) => {
      if (tripStatus !== "Alle" && booking.status !== tripStatus) return false;
      if (lifecycle === "offen") {
        if (!hasOpen || booking.booking_status === "storniert") return false;
      } else if (lifecycle === "ueberfaellig") {
        if (!hasOverdue) return false;
      } else if (lifecycle !== "Alle" && booking.booking_status !== lifecycle) {
        return false;
      }
      if (returnFilter === "offen" && booking.returned_at) return false;
      if (returnFilter === "erledigt" && !booking.returned_at) return false;
      if (vehicleId !== "Alle" && booking.vehicle_id !== vehicleId) return false;
      if (
        category !== "Alle" &&
        (booking.vehicles?.category ?? "") !== category
      ) {
        return false;
      }
      if (year !== "Alle" && !booking.start_date.startsWith(year)) return false;
      if (dateFrom && booking.start_date < dateFrom) return false;
      if (dateTo && booking.start_date > dateTo) return false;
      if (!q) return true;
      const vehicle = booking.vehicles;
      const haystack = [
        booking.customer_name,
        booking.customer_phone,
        booking.customer_email,
        booking.booking_number,
        booking.access_code,
        booking.admin_notes,
        vehicle?.name,
        vehicle?.internal_number,
        vehicle?.license_plate,
        vehicle?.category,
        BOOKING_LIFECYCLE_LABELS[booking.booking_status],
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    const dir = sortDir === "asc" ? 1 : -1;
    rows.sort((left, right) => {
      const a = left.booking;
      const b = right.booking;
      let cmp = 0;
      switch (sortKey) {
        case "end_date":
          cmp = compareText(a.end_date, b.end_date);
          break;
        case "booking_number":
          cmp = compareText(a.booking_number, b.booking_number);
          break;
        case "customer_name":
          cmp = compareText(a.customer_name, b.customer_name);
          break;
        case "vehicle":
          cmp = compareText(
            a.vehicles?.name ?? "",
            b.vehicles?.name ?? "",
          );
          break;
        case "created_at":
          cmp = compareText(a.created_at, b.created_at);
          break;
        case "start_date":
        default:
          cmp = compareText(a.start_date, b.start_date);
          break;
      }
      if (cmp !== 0) return cmp * dir;
      return compareText(a.booking_number, b.booking_number) * dir;
    });

    return rows;
  }, [
    category,
    dateFrom,
    dateTo,
    enriched,
    lifecycle,
    query,
    returnFilter,
    sortDir,
    sortKey,
    tripStatus,
    vehicleId,
    year,
  ]);

  const hasExtraFilters =
    returnFilter !== "Alle" ||
    vehicleId !== "Alle" ||
    category !== "Alle" ||
    year !== "Alle" ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sortKey !== "start_date" ||
    sortDir !== "desc";

  function resetExtraFilters() {
    setReturnFilter("Alle");
    setVehicleId("Alle");
    setCategory("Alle");
    setYear("Alle");
    setDateFrom("");
    setDateTo("");
    setSortKey("start_date");
    setSortDir("desc");
  }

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

  function togglePayment(
    bookingId: string,
    kind: BookingPaymentKind,
    paid: boolean,
  ) {
    setError(null);
    startTransition(async () => {
      const result = await setBookingPaymentPaidAction(bookingId, kind, paid);
      if (result?.error) setError(result.error);
    });
  }

  function setLifecycleStatus(
    bookingId: string,
    status: BookingLifecycleStatus,
  ) {
    setError(null);
    startTransition(async () => {
      const result = await setBookingLifecycleStatusAction(bookingId, status);
      if (result?.error) setError(result.error);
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

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Buchungsstatus
        </p>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {LIFECYCLE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLifecycle(tab.id)}
              className={cn(
                "min-h-11 shrink-0 rounded-xl border px-3 text-sm font-semibold",
                lifecycle === tab.id
                  ? tab.id === "ueberfaellig"
                    ? "border-rose-700 bg-rose-700 text-white"
                    : tab.id === "offen"
                      ? "border-amber-600 bg-amber-500 text-slate-900"
                      : "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700",
              )}
            >
              {tab.label}
              <span className="ml-2 text-xs opacity-70">
                {lifecycleCounts[tab.id]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Mietzeitraum
        </p>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {TRIP_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setTripStatus(tab)}
              className={cn(
                "min-h-11 shrink-0 rounded-xl border px-3 text-sm font-semibold",
                tripStatus === tab
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700",
              )}
            >
              {tab}
              <span className="ml-2 text-xs opacity-70">{tripCounts[tab]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ArrowDownUp className="h-4 w-4 text-slate-500" />
            Sortierung &amp; Filter
          </p>
          {hasExtraFilters ? (
            <button
              type="button"
              onClick={resetExtraFilters}
              className="text-sm font-semibold text-amber-700 hover:text-amber-800"
            >
              Zurücksetzen
            </button>
          ) : null}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <label className="space-y-1 text-sm text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Sortieren nach
            </span>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Richtung
            </span>
            <select
              value={sortDir}
              onChange={(e) => setSortDir(e.target.value as SortDir)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
            >
              <option value="desc">Absteigend</option>
              <option value="asc">Aufsteigend</option>
            </select>
          </label>
          <label className="space-y-1 text-sm text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Fahrzeug
            </span>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
            >
              <option value="Alle">Alle Fahrzeuge</option>
              {vehicleOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Mietklasse
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
            >
              <option value="Alle">Alle Klassen</option>
              {categoryOptions.map((code) => (
                <option key={code} value={code}>
                  {mietklasseLabel(code) || code}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Jahr (Abfahrt)
            </span>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
            >
              <option value="Alle">Alle Jahre</option>
              {yearOptions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Rücknahme
            </span>
            <select
              value={returnFilter}
              onChange={(e) =>
                setReturnFilter(e.target.value as ReturnFilter)
              }
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
            >
              <option value="Alle">Alle</option>
              <option value="offen">Noch offen</option>
              <option value="erledigt">Erledigt</option>
            </select>
          </label>
          <label className="space-y-1 text-sm text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Abfahrt von
            </span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
            />
          </label>
          <label className="space-y-1 text-sm text-slate-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Abfahrt bis
            </span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
            />
          </label>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          {filtered.length} von {bookings.length} Buchungen
        </p>
      </div>

      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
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
                  <th className="px-4 py-3 font-semibold">Zeitraum</th>
                  <th className="px-4 py-3 font-semibold">Zahlungen</th>
                  <th className="px-4 py-3 font-semibold">Notiz</th>
                  <th className="px-4 py-3 font-semibold">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ booking, schedule, hasOverdue }) => (
                  <tr
                    key={booking.id}
                    className={cn(
                      "border-b border-slate-100 last:border-0",
                      hasOverdue ? "bg-rose-50/40" : undefined,
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            tone={
                              booking.booking_status === "storniert"
                                ? "neutral"
                                : booking.booking_status === "anfrage"
                                  ? "warning"
                                  : "success"
                            }
                          >
                            {
                              BOOKING_LIFECYCLE_LABELS[
                                booking.booking_status
                              ]
                            }
                          </Badge>
                          <Badge tone={bookingStatusTone(booking.status)}>
                            {booking.status}
                          </Badge>
                          {booking.returned_at ? (
                            <Badge tone="success">Rücknahme</Badge>
                          ) : null}
                        </div>
                        <select
                          value={booking.booking_status}
                          disabled={isPending}
                          onChange={(e) =>
                            setLifecycleStatus(
                              booking.id,
                              e.target.value as BookingLifecycleStatus,
                            )
                          }
                          className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800"
                        >
                          <option value="anfrage">Anfrage</option>
                          <option value="confirmed">Bestätigt</option>
                          <option value="storniert">Storniert</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {booking.booking_number}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {booking.vehicles?.name ?? "–"}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <code className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs font-semibold tracking-wider text-slate-900">
                          {booking.access_code}
                        </code>
                        <CopyCodeButton
                          code={booking.access_code}
                          className="min-h-8 px-2 text-xs"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{booking.customer_name}</div>
                      {booking.customer_phone ? (
                        <a
                          href={`tel:${booking.customer_phone}`}
                          className="mt-0.5 block text-xs font-medium text-slate-600 underline-offset-2 hover:underline"
                        >
                          {booking.customer_phone}
                        </a>
                      ) : null}
                      {!booking.customer_email ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-800">
                          <MailWarning className="h-3.5 w-3.5" />
                          E-Mail fehlt
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatDateRangeDe(booking.start_date, booking.end_date)}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentButtons
                        bookingId={booking.id}
                        schedule={schedule}
                        disabled={isPending}
                        onToggle={togglePayment}
                      />
                    </td>
                    <td className="px-4 py-3">
                      {hasAdminNotes(booking.admin_notes) ? (
                        <div className="flex max-w-[12rem] items-start gap-1.5 text-slate-700">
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
            {filtered.map(({ booking, schedule, hasOverdue }) => (
              <li
                key={booking.id}
                className={cn(
                  "rounded-2xl border bg-white p-4 shadow-sm",
                  hasOverdue
                    ? "border-rose-300"
                    : "border-slate-200",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {booking.booking_number}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {booking.customer_name}
                    </p>
                    {booking.customer_phone ? (
                      <a
                        href={`tel:${booking.customer_phone}`}
                        className="mt-0.5 block text-xs font-medium text-slate-600 underline-offset-2 hover:underline"
                      >
                        {booking.customer_phone}
                      </a>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge
                      tone={
                        booking.booking_status === "storniert"
                          ? "neutral"
                          : booking.booking_status === "anfrage"
                            ? "warning"
                            : "success"
                      }
                    >
                      {BOOKING_LIFECYCLE_LABELS[booking.booking_status]}
                    </Badge>
                    <Badge tone={bookingStatusTone(booking.status)}>
                      {booking.status}
                    </Badge>
                  </div>
                </div>

                <select
                  value={booking.booking_status}
                  disabled={isPending}
                  onChange={(e) =>
                    setLifecycleStatus(
                      booking.id,
                      e.target.value as BookingLifecycleStatus,
                    )
                  }
                  className="mt-3 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"
                >
                  <option value="anfrage">Anfrage</option>
                  <option value="confirmed">Bestätigt</option>
                  <option value="storniert">Storniert</option>
                </select>

                <p className="mt-3 text-sm font-medium text-slate-900">
                  {booking.vehicles?.name ?? "–"}
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {formatDateRangeDe(booking.start_date, booking.end_date)}
                </p>

                <div className="mt-3">
                  <PaymentButtons
                    bookingId={booking.id}
                    schedule={schedule}
                    disabled={isPending}
                    onToggle={togglePayment}
                  />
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
          Buchung <strong>{pendingDelete?.booking_number}</strong> von{" "}
          <strong>{pendingDelete?.customer_name}</strong> wirklich löschen? Der
          Freischaltcode wird ungültig. Zum Behalten lieber Status „Storniert“
          setzen.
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
