"use client";

import {
  createOccupancyBookingAction,
  type OccupancyCreateState,
} from "@/app/admin/(panel)/belegungsplan/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { mietklasseLabel, VEHICLE_CATEGORIES } from "@/lib/mietklassen";
import type {
  OccupancyBooking,
  OccupancyVehicle,
} from "@/lib/admin/data";
import { cn } from "@/lib/utils/cn";
import { berlinTodayIsoDate, formatDateDe } from "@/lib/utils/format";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";

const DAY_MS = 86_400_000;
const WEEKDAY_LABELS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONTH_LABELS = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

type DraftRange = {
  vehicleId: string;
  start: string;
  end: string;
};

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y!, m! - 1, d!);
}

function addDays(iso: string, days: number): string {
  const date = parseIso(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function isoDaysBetween(a: string, b: string): number {
  return Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / DAY_MS);
}

function normalizeRange(a: string, b: string): { start: string; end: string } {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

function isoWeek(iso: string): number {
  const date = parseIso(iso);
  const thursday = new Date(date);
  thursday.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(thursday.getFullYear(), 0, 4);
  return (
    1 +
    Math.round(
      ((thursday.getTime() - week1.getTime()) / DAY_MS -
        3 +
        ((week1.getDay() + 6) % 7)) /
        7,
    )
  );
}

function vehicleLabel(vehicle: OccupancyVehicle): string {
  const bits = [
    vehicle.name,
    vehicle.internal_number,
    vehicle.license_plate,
    vehicle.category !== "offen" ? vehicle.category : null,
    vehicle.sleeping_places != null ? `${vehicle.sleeping_places} Plätze` : null,
  ].filter(Boolean);
  return bits.join(" · ");
}

const emptyCreate: OccupancyCreateState = {};

function CreateBookingDialog({
  draft,
  vehicle,
  suggestedBookingNumber,
  onClose,
}: {
  draft: DraftRange;
  vehicle: OccupancyVehicle;
  suggestedBookingNumber: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    createOccupancyBookingAction,
    emptyCreate,
  );
  const [confirmOverlap, setConfirmOverlap] = useState(false);

  useEffect(() => {
    if (state.success && state.bookingId) {
      router.push(`/admin/bookings/${state.bookingId}?created=1`);
      router.refresh();
    }
  }, [state.success, state.bookingId, router]);

  useEffect(() => {
    if (state.overlapWarning) setConfirmOverlap(false);
  }, [state.overlapWarning]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="occupancy-create-title"
        className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="occupancy-create-title"
              className="font-[family-name:var(--font-syne)] text-xl font-semibold"
            >
              Neue Buchung
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {vehicleLabel(vehicle)}
              <br />
              {formatDateDe(draft.start)} – {formatDateDe(draft.end)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
          >
            Schließen
          </button>
        </div>

        <form action={formAction} className="mt-4 space-y-4">
          <input type="hidden" name="vehicle_id" value={draft.vehicleId} />
          <input type="hidden" name="start_date" value={draft.start} />
          <input type="hidden" name="end_date" value={draft.end} />
          {confirmOverlap ? (
            <input type="hidden" name="confirm_overlap" value="true" />
          ) : null}

          <Input
            name="customer_name"
            label="Mietername"
            required
            disabled={isPending}
          />
          <Input
            name="customer_email"
            type="email"
            label="E-Mail"
            required
            disabled={isPending}
          />
          <Input
            name="booking_number"
            label="Buchungsnummer"
            defaultValue={suggestedBookingNumber}
            required
            disabled={isPending}
          />

          {state.overlapWarning && state.overlaps ? (
            <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-3 text-sm text-amber-950">
              <p className="font-semibold">Überlappung mit bestehender Buchung</p>
              <ul className="list-disc space-y-1 pl-5">
                {state.overlaps.map((item) => (
                  <li key={item.id}>
                    {item.booking_number} · {item.customer_name} ·{" "}
                    {formatDateDe(item.start_date)}–{formatDateDe(item.end_date)}
                  </li>
                ))}
              </ul>
              <label className="inline-flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={confirmOverlap}
                  onChange={(e) => setConfirmOverlap(e.target.checked)}
                  className="h-4 w-4 rounded border-amber-400 text-amber-600"
                />
                Trotzdem speichern
              </label>
            </div>
          ) : null}

          {state.error ? (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {state.error}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              disabled={isPending || (Boolean(state.overlapWarning) && !confirmOverlap)}
            >
              {isPending ? "Speichern…" : "Buchung anlegen"}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Abbrechen
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function OccupancyBoard({
  year,
  monthIndex,
  vehicles,
  bookings,
  suggestedBookingNumber,
}: {
  year: number;
  monthIndex: number;
  vehicles: OccupancyVehicle[];
  bookings: OccupancyBooking[];
  suggestedBookingNumber: string;
}) {
  const router = useRouter();
  const [, startNav] = useTransition();
  const today = berlinTodayIsoDate();
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [drag, setDrag] = useState<DraftRange | null>(null);
  const [draft, setDraft] = useState<DraftRange | null>(null);
  const dragging = useRef(false);

  const days = useMemo(() => {
    const count = daysInMonth(year, monthIndex);
    return Array.from({ length: count }, (_, i) => {
      const iso = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
      const date = parseIso(iso);
      return {
        iso,
        day: i + 1,
        weekday: WEEKDAY_LABELS[date.getDay()]!,
        week: isoWeek(iso),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        isToday: iso === today,
      };
    });
  }, [year, monthIndex, today]);

  const rangeStart = days[0]!.iso;
  const rangeEnd = days[days.length - 1]!.iso;

  const filteredVehicles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      if (category !== "all" && vehicle.category !== category) return false;
      if (!q) return true;
      return vehicleLabel(vehicle).toLowerCase().includes(q);
    });
  }, [vehicles, category, query]);

  const bookingsByVehicle = useMemo(() => {
    const map = new Map<string, OccupancyBooking[]>();
    for (const booking of bookings) {
      const list = map.get(booking.vehicle_id) ?? [];
      list.push(booking);
      map.set(booking.vehicle_id, list);
    }
    return map;
  }, [bookings]);

  function goMonth(delta: number) {
    const next = new Date(year, monthIndex + delta, 1);
    const y = next.getFullYear();
    const m = String(next.getMonth() + 1).padStart(2, "0");
    startNav(() => {
      router.push(`/admin/belegungsplan?month=${y}-${m}`);
    });
  }

  function onCellDown(vehicleId: string, iso: string) {
    dragging.current = true;
    setSelectedVehicleId(vehicleId);
    setDrag({ vehicleId, start: iso, end: iso });
  }

  function onCellEnter(vehicleId: string, iso: string) {
    if (!dragging.current || !drag || drag.vehicleId !== vehicleId) return;
    setDrag({ ...drag, end: iso });
  }

  function onCellUp() {
    if (!dragging.current || !drag) return;
    dragging.current = false;
    const range = normalizeRange(drag.start, drag.end);
    setDraft({ vehicleId: drag.vehicleId, ...range });
    setDrag(null);
  }

  useEffect(() => {
    function endDrag() {
      if (!dragging.current) return;
      dragging.current = false;
      setDrag((current) => {
        if (!current) return null;
        const range = normalizeRange(current.start, current.end);
        setDraft({ vehicleId: current.vehicleId, ...range });
        return null;
      });
    }
    window.addEventListener("mouseup", endDrag);
    return () => window.removeEventListener("mouseup", endDrag);
  }, []);

  const draftVehicle = draft
    ? vehicles.find((item) => item.id === draft.vehicleId) ?? null
    : null;

  const activeSelection = drag
    ? normalizeRange(drag.start, drag.end)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" onClick={() => goMonth(-1)}>
            ←
          </Button>
          <p className="min-w-[10rem] text-center font-[family-name:var(--font-syne)] text-lg font-semibold">
            {MONTH_LABELS[monthIndex]} {year}
          </p>
          <Button type="button" variant="secondary" onClick={() => goMonth(1)}>
            →
          </Button>
        </div>
        <label className="flex min-w-[12rem] flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Mietklasse</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">Alle</option>
            {VEHICLE_CATEGORIES.map((code) => (
              <option key={code} value={code}>
                {mietklasseLabel(code)}
              </option>
            ))}
          </select>
        </label>
        <div className="min-w-[14rem] flex-1">
          <Input
            label="Objektsuche"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, Kennzeichen, Nr…"
          />
        </div>
        <p className="text-xs text-slate-500">
          Neue Buchung: auf freiem Tag klicken und ziehen.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-auto">
          <div
            className="min-w-max"
            style={{ width: `${220 + days.length * 36}px` }}
          >
            <div className="sticky top-0 z-20 flex border-b border-slate-200 bg-slate-50">
              <div className="sticky left-0 z-30 flex w-[220px] shrink-0 items-end border-r border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Fahrzeug
              </div>
              <div className="flex">
                {days.map((day) => (
                  <div
                    key={day.iso}
                    className={cn(
                      "flex w-9 flex-col items-center border-r border-slate-100 px-0.5 py-1 text-[10px]",
                      day.isWeekend && "bg-slate-100/80",
                      day.isToday && "bg-emerald-100",
                    )}
                    title={`${day.weekday} ${formatDateDe(day.iso)} · KW ${day.week}`}
                  >
                    <span className="text-slate-400">KW{day.week}</span>
                    <span className="font-semibold text-slate-700">
                      {day.weekday}
                    </span>
                    <span className="text-slate-800">{day.day}</span>
                  </div>
                ))}
              </div>
            </div>

            {filteredVehicles.length === 0 ? (
              <p className="px-4 py-8 text-sm text-slate-600">
                Keine Fahrzeuge für diese Filter.
              </p>
            ) : (
              filteredVehicles.map((vehicle) => {
                const rowBookings = bookingsByVehicle.get(vehicle.id) ?? [];
                const selected = selectedVehicleId === vehicle.id;
                return (
                  <div
                    key={vehicle.id}
                    className={cn(
                      "relative flex border-b border-slate-100",
                      selected && "bg-sky-50/70",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedVehicleId((id) =>
                          id === vehicle.id ? null : vehicle.id,
                        )
                      }
                      className="sticky left-0 z-10 flex w-[220px] shrink-0 flex-col justify-center border-r border-slate-200 bg-inherit px-3 py-2 text-left"
                    >
                      <span className="line-clamp-2 text-sm font-semibold text-slate-900">
                        {vehicle.name}
                      </span>
                      <span className="line-clamp-1 text-[11px] text-slate-500">
                        {[vehicle.internal_number, vehicle.license_plate, vehicle.category]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </button>

                    <div className="relative flex h-14">
                      {days.map((day) => {
                        const inSelection =
                          activeSelection &&
                          drag?.vehicleId === vehicle.id &&
                          day.iso >= activeSelection.start &&
                          day.iso <= activeSelection.end;
                        return (
                          <div
                            key={day.iso}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              onCellDown(vehicle.id, day.iso);
                            }}
                            onMouseEnter={() => onCellEnter(vehicle.id, day.iso)}
                            onMouseUp={onCellUp}
                            className={cn(
                              "w-9 border-r border-slate-100",
                              day.isWeekend && "bg-slate-50",
                              day.isToday && "bg-emerald-50",
                              inSelection && "bg-amber-200/70",
                            )}
                          />
                        );
                      })}

                      {rowBookings.map((booking) => {
                        const visibleStart =
                          booking.start_date < rangeStart
                            ? rangeStart
                            : booking.start_date;
                        const visibleEnd =
                          booking.end_date > rangeEnd
                            ? rangeEnd
                            : booking.end_date;
                        if (visibleEnd < rangeStart || visibleStart > rangeEnd) {
                          return null;
                        }
                        const left = isoDaysBetween(rangeStart, visibleStart);
                        const span =
                          isoDaysBetween(visibleStart, visibleEnd) + 1;
                        const isAnfrage = booking.booking_status === "anfrage";
                        return (
                          <Link
                            key={booking.id}
                            href={`/admin/bookings/${booking.id}`}
                            className={cn(
                              "absolute top-2 z-[5] flex h-10 items-center overflow-hidden rounded-md px-1.5 text-[11px] font-semibold text-white shadow-sm",
                              isAnfrage
                                ? "bg-violet-500 hover:bg-violet-600"
                                : "bg-sky-600 hover:bg-sky-700",
                            )}
                            style={{
                              left: `${left * 36 + 2}px`,
                              width: `${Math.max(span * 36 - 4, 28)}px`,
                            }}
                            title={`${booking.booking_number} · ${booking.customer_name}`}
                            onMouseDown={(e) => e.stopPropagation()}
                          >
                            <span className="truncate">
                              {booking.booking_number} · {booking.customer_name}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {draft && draftVehicle ? (
        <CreateBookingDialog
          draft={draft}
          vehicle={draftVehicle}
          suggestedBookingNumber={suggestedBookingNumber}
          onClose={() => setDraft(null)}
        />
      ) : null}
    </div>
  );
}
