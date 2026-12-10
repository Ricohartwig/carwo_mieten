"use client";

import {
  createOccupancyBookingAction,
  updateOccupancyBookingDatesAction,
  type OccupancyCreateState,
  type OccupancyUpdateState,
} from "@/app/admin/(panel)/belegungsplan/actions";
import {
  CustomerPicker,
  type CustomerPickerValue,
} from "@/components/admin/CustomerPicker";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { mietklasseLabel, VEHICLE_CATEGORIES } from "@/lib/mietklassen";
import type {
  OccupancyBooking,
  OccupancyVehicle,
} from "@/lib/admin/data";
import {
  cellWidthForView,
  occupancyHref,
  occupancyPeriodLabel,
  shiftOccupancyAnchor,
  type OccupancyView,
} from "@/lib/admin/occupancy-range";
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

type DraftRange = {
  vehicleId: string;
  start: string;
  end: string;
};

type BookingEditMode = "move" | "resize-start" | "resize-end";

type BookingEdit = {
  mode: BookingEditMode;
  bookingId: string;
  originStart: string;
  originEnd: string;
  originVehicleId: string;
  grabOffsetDays: number;
  previewStart: string;
  previewEnd: string;
  previewVehicleId: string;
  moved: boolean;
};

type PendingUpdate = {
  booking: OccupancyBooking;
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

function isoDaysBetween(a: string, b: string): number {
  return Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / DAY_MS);
}

function normalizeRange(a: string, b: string): { start: string; end: string } {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

/** Belegte Tage je Fahrzeug (exkl. optionaler Buchung, z. B. die gerade verschobene). */
function buildOccupiedDays(
  bookings: OccupancyBooking[],
  excludeId?: string | null,
): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const booking of bookings) {
    if (excludeId && booking.id === excludeId) continue;
    let set = map.get(booking.vehicle_id);
    if (!set) {
      set = new Set();
      map.set(booking.vehicle_id, set);
    }
    let cursor = booking.start_date;
    while (cursor <= booking.end_date) {
      set.add(cursor);
      cursor = addDays(cursor, 1);
    }
  }
  return map;
}

function isDayOccupied(
  occupied: Map<string, Set<string>>,
  vehicleId: string,
  iso: string,
): boolean {
  return occupied.get(vehicleId)?.has(iso) ?? false;
}

function rangeHitsOccupied(
  occupied: Map<string, Set<string>>,
  vehicleId: string,
  start: string,
  end: string,
): boolean {
  const range = normalizeRange(start, end);
  let cursor = range.start;
  while (cursor <= range.end) {
    if (isDayOccupied(occupied, vehicleId, cursor)) return true;
    cursor = addDays(cursor, 1);
  }
  return false;
}

/** Beim Neu-Anlegen: Auswahl nur über zusammenhängende freie Tage vom Anker. */
function clampCreateEnd(
  occupied: Map<string, Set<string>>,
  vehicleId: string,
  start: string,
  desiredEnd: string,
): string {
  if (desiredEnd === start) return start;
  const forward = desiredEnd > start;
  let lastOk = start;
  let cursor = start;
  while (true) {
    const next = addDays(cursor, forward ? 1 : -1);
    if (forward ? next > desiredEnd : next < desiredEnd) break;
    if (isDayOccupied(occupied, vehicleId, next)) break;
    lastOk = next;
    cursor = next;
  }
  return lastOk;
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
const emptyUpdate: OccupancyUpdateState = {};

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
  const [startDate, setStartDate] = useState(draft.start);
  const [endDate, setEndDate] = useState(draft.end);
  const [createNewCustomer, setCreateNewCustomer] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [street, setStreet] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    if (state.success && state.bookingId) {
      router.push(`/admin/bookings/${state.bookingId}?created=1`);
      router.refresh();
    }
  }, [state.success, state.bookingId, router]);

  useEffect(() => {
    if (state.overlapWarning) setConfirmOverlap(false);
  }, [state.overlapWarning]);

  function applyCustomer(customer: CustomerPickerValue | null) {
    if (!customer) return;
    setCreateNewCustomer(false);
    setCustomerName(customer.name);
    setCustomerEmail(customer.email ?? "");
    setCustomerPhone(customer.phone ?? "");
    setStreet(customer.street ?? "");
    setHouseNumber(customer.house_number ?? "");
    setPostalCode(customer.postal_code ?? "");
    setCity(customer.city ?? "");
  }

  function startNewCustomer() {
    setCreateNewCustomer(true);
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setStreet("");
    setHouseNumber("");
    setPostalCode("");
    setCity("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="occupancy-create-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="occupancy-create-title"
              className="font-[family-name:var(--font-syne)] text-xl font-semibold"
            >
              Neue Buchung
            </h2>
            <p className="mt-1 text-sm text-slate-600">{vehicleLabel(vehicle)}</p>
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
          <input
            type="hidden"
            name="create_customer"
            value={createNewCustomer ? "true" : "false"}
          />
          {confirmOverlap ? (
            <input type="hidden" name="confirm_overlap" value="true" />
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              name="start_date"
              type="date"
              label="Mietbeginn"
              value={startDate}
              onChange={(e) => {
                const next = e.target.value;
                setStartDate(next);
                if (endDate < next) setEndDate(next);
              }}
              required
              disabled={isPending}
            />
            <Input
              name="end_date"
              type="date"
              label="Mietende"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
              disabled={isPending}
            />
          </div>
          <p className="text-xs text-slate-500">
            Zeitraum nachträglich korrigieren, falls beim Ziehen etwas daneben
            ging.
          </p>

          {!createNewCustomer ? (
            <CustomerPicker
              createHref={null}
              onCreateClick={startNewCustomer}
              onSelect={applyCustomer}
            />
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-amber-950">
                  Neuen Mieter anlegen
                </p>
                <button
                  type="button"
                  onClick={() => setCreateNewCustomer(false)}
                  className="text-xs font-semibold text-amber-800 underline-offset-2 hover:underline"
                >
                  Stattdessen suchen
                </button>
              </div>
              <p className="mt-1 text-xs text-amber-900/80">
                Wird im Mieter-CMS gespeichert und mit der Buchung verknüpft.
              </p>
            </div>
          )}

          <Input
            name="customer_name"
            label="Mietername"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            disabled={isPending}
          />
          <Input
            name="customer_email"
            type="email"
            label="E-Mail"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            required
            disabled={isPending}
          />

          {createNewCustomer ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                name="customer_phone"
                type="tel"
                label="Telefonnummer"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                disabled={isPending}
              />
              <div className="hidden sm:block" />
              <Input
                name="street"
                label="Straße"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                disabled={isPending}
              />
              <Input
                name="house_number"
                label="Hausnummer"
                value={houseNumber}
                onChange={(e) => setHouseNumber(e.target.value)}
                disabled={isPending}
              />
              <Input
                name="postal_code"
                label="PLZ"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                disabled={isPending}
              />
              <Input
                name="city"
                label="Ort"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={isPending}
              />
            </div>
          ) : null}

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

function UpdateBookingDialog({
  pending,
  vehicle,
  onClose,
}: {
  pending: PendingUpdate;
  vehicle: OccupancyVehicle | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    updateOccupancyBookingDatesAction,
    emptyUpdate,
  );
  const [confirmOverlap, setConfirmOverlap] = useState(false);

  useEffect(() => {
    if (state.success) {
      onClose();
      router.refresh();
    }
  }, [state.success, onClose, router]);

  useEffect(() => {
    if (state.overlapWarning) setConfirmOverlap(false);
  }, [state.overlapWarning]);

  const origin = pending.booking;
  const vehicleChanged = pending.vehicleId !== origin.vehicle_id;
  const datesChanged =
    pending.start !== origin.start_date || pending.end !== origin.end_date;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="occupancy-update-title"
        className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="occupancy-update-title"
              className="font-[family-name:var(--font-syne)] text-xl font-semibold"
            >
              Buchung verschieben
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {origin.booking_number} · {origin.customer_name}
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

        <dl className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm">
          {datesChanged ? (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Zeitraum
              </dt>
              <dd className="mt-0.5 text-slate-800">
                <span className="text-slate-500 line-through">
                  {formatDateDe(origin.start_date)} –{" "}
                  {formatDateDe(origin.end_date)}
                </span>
                <span className="mx-2 text-slate-400">→</span>
                <span className="font-semibold">
                  {formatDateDe(pending.start)} – {formatDateDe(pending.end)}
                </span>
              </dd>
            </div>
          ) : null}
          {vehicleChanged ? (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Fahrzeug
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-800">
                {vehicle ? vehicleLabel(vehicle) : pending.vehicleId}
              </dd>
            </div>
          ) : null}
          {!datesChanged && !vehicleChanged ? (
            <p className="text-slate-600">Keine Änderung.</p>
          ) : null}
        </dl>

        <form action={formAction} className="mt-4 space-y-4">
          <input type="hidden" name="booking_id" value={pending.booking.id} />
          <input type="hidden" name="vehicle_id" value={pending.vehicleId} />
          <input type="hidden" name="start_date" value={pending.start} />
          <input type="hidden" name="end_date" value={pending.end} />
          {confirmOverlap ? (
            <input type="hidden" name="confirm_overlap" value="true" />
          ) : null}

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
          {state.inquiryNote ? (
            <p className="rounded-xl bg-violet-50 px-3 py-2 text-sm text-violet-900">
              {state.inquiryNote}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              disabled={
                isPending ||
                (!datesChanged && !vehicleChanged) ||
                (Boolean(state.overlapWarning) && !confirmOverlap)
              }
            >
              {isPending ? "Speichern…" : "Änderung speichern"}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Abbrechen
            </Button>
            <Link
              href={`/admin/bookings/${pending.booking.id}`}
              className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Zur Buchung
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

const VIEW_OPTIONS: Array<{ value: OccupancyView; label: string }> = [
  { value: "month", label: "Monat" },
  { value: "week", label: "Woche" },
  { value: "day", label: "Tag" },
];

export function OccupancyBoard({
  view,
  anchorDate,
  rangeStart,
  rangeEnd,
  vehicles,
  bookings,
  suggestedBookingNumber,
}: {
  view: OccupancyView;
  anchorDate: string;
  rangeStart: string;
  rangeEnd: string;
  vehicles: OccupancyVehicle[];
  bookings: OccupancyBooking[];
  suggestedBookingNumber: string;
}) {
  const router = useRouter();
  const [, startNav] = useTransition();
  const today = berlinTodayIsoDate();
  const cellW = cellWidthForView(view);
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [drag, setDrag] = useState<DraftRange | null>(null);
  const [draft, setDraft] = useState<DraftRange | null>(null);
  const [edit, setEdit] = useState<BookingEdit | null>(null);
  const [pendingUpdate, setPendingUpdate] = useState<PendingUpdate | null>(null);
  const creating = useRef(false);
  const editing = useRef(false);
  const editRef = useRef<BookingEdit | null>(null);
  const occupiedRef = useRef<Map<string, Set<string>>>(new Map());
  const [interactionActive, setInteractionActive] = useState(false);

  useEffect(() => {
    editRef.current = edit;
  }, [edit]);

  const occupiedByVehicle = useMemo(
    () => buildOccupiedDays(bookings, edit?.bookingId ?? null),
    [bookings, edit?.bookingId],
  );

  useEffect(() => {
    occupiedRef.current = occupiedByVehicle;
  }, [occupiedByVehicle]);

  const days = useMemo(() => {
    const list: Array<{
      iso: string;
      day: number;
      weekday: string;
      week: number;
      isWeekend: boolean;
      isToday: boolean;
    }> = [];
    let cursor = rangeStart;
    while (cursor <= rangeEnd) {
      const date = parseIso(cursor);
      list.push({
        iso: cursor,
        day: date.getDate(),
        weekday: WEEKDAY_LABELS[date.getDay()]!,
        week: isoWeek(cursor),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        isToday: cursor === today,
      });
      cursor = addDays(cursor, 1);
    }
    return list;
  }, [rangeStart, rangeEnd, today]);

  const periodLabel = occupancyPeriodLabel(view, rangeStart, rangeEnd);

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
      if (edit?.bookingId === booking.id) continue;
      const list = map.get(booking.vehicle_id) ?? [];
      list.push(booking);
      map.set(booking.vehicle_id, list);
    }
    if (edit) {
      const booking = bookings.find((item) => item.id === edit.bookingId);
      if (booking) {
        const preview: OccupancyBooking = {
          ...booking,
          vehicle_id: edit.previewVehicleId,
          start_date: edit.previewStart,
          end_date: edit.previewEnd,
        };
        const list = map.get(edit.previewVehicleId) ?? [];
        list.push(preview);
        map.set(edit.previewVehicleId, list);
      }
    }
    return map;
  }, [bookings, edit]);

  function goPeriod(delta: number) {
    const nextAnchor = shiftOccupancyAnchor(view, anchorDate, delta);
    startNav(() => {
      router.push(occupancyHref({ view, date: nextAnchor }));
    });
  }

  function switchView(nextView: OccupancyView) {
    startNav(() => {
      router.push(occupancyHref({ view: nextView, date: anchorDate }));
    });
  }

  function onCellDown(vehicleId: string, iso: string) {
    if (editing.current || pendingUpdate) return;
    if (isDayOccupied(occupiedRef.current, vehicleId, iso)) return;
    creating.current = true;
    setInteractionActive(true);
    setSelectedVehicleId(vehicleId);
    setDrag({ vehicleId, start: iso, end: iso });
  }

  function applyEditAtCell(vehicleId: string, iso: string) {
    setEdit((current) => {
      if (!current) return null;
      const occupied = occupiedRef.current;

      if (current.mode === "move") {
        const duration = isoDaysBetween(current.originStart, current.originEnd);
        const newStart = addDays(iso, -current.grabOffsetDays);
        const newEnd = addDays(newStart, duration);
        if (rangeHitsOccupied(occupied, vehicleId, newStart, newEnd)) {
          return current;
        }
        const moved =
          newStart !== current.originStart ||
          newEnd !== current.originEnd ||
          vehicleId !== current.originVehicleId;
        return {
          ...current,
          previewStart: newStart,
          previewEnd: newEnd,
          previewVehicleId: vehicleId,
          moved,
        };
      }

      if (current.mode === "resize-start") {
        let newStart = iso <= current.originEnd ? iso : current.originEnd;
        if (newStart < current.originStart) {
          // Nach links verlängern: nur bis vor die nächste Belegung
          newStart = clampCreateEnd(
            occupied,
            current.originVehicleId,
            current.originStart,
            newStart,
          );
        } else if (newStart > current.originStart) {
          // Nach rechts kürzen: eigener Bereich, immer ok
        }
        if (
          newStart !== current.originStart &&
          rangeHitsOccupied(
            occupied,
            current.originVehicleId,
            newStart,
            current.originEnd,
          )
        ) {
          return current;
        }
        return {
          ...current,
          previewStart: newStart,
          previewEnd: current.originEnd,
          previewVehicleId: current.originVehicleId,
          moved: newStart !== current.originStart,
        };
      }

      let newEnd = iso >= current.originStart ? iso : current.originStart;
      if (newEnd > current.originEnd) {
        newEnd = clampCreateEnd(
          occupied,
          current.originVehicleId,
          current.originEnd,
          newEnd,
        );
      }
      if (
        newEnd !== current.originEnd &&
        rangeHitsOccupied(
          occupied,
          current.originVehicleId,
          current.originStart,
          newEnd,
        )
      ) {
        return current;
      }
      return {
        ...current,
        previewStart: current.originStart,
        previewEnd: newEnd,
        previewVehicleId: current.originVehicleId,
        moved: newEnd !== current.originEnd,
      };
    });
  }

  function onCellEnter(vehicleId: string, iso: string) {
    if (editing.current) {
      applyEditAtCell(vehicleId, iso);
      return;
    }
    if (!creating.current || !drag || drag.vehicleId !== vehicleId) return;
    const clampedEnd = clampCreateEnd(
      occupiedRef.current,
      vehicleId,
      drag.start,
      iso,
    );
    setDrag({ ...drag, end: clampedEnd });
  }

  function finishCreateDrag() {
    if (!creating.current) return;
    creating.current = false;
    setInteractionActive(false);
    setDrag((current) => {
      if (!current) return null;
      const range = normalizeRange(current.start, current.end);
      if (
        rangeHitsOccupied(
          occupiedRef.current,
          current.vehicleId,
          range.start,
          range.end,
        )
      ) {
        return null;
      }
      setDraft({ vehicleId: current.vehicleId, ...range });
      return null;
    });
  }

  function finishBookingEdit() {
    if (!editing.current) return;
    editing.current = false;
    setInteractionActive(false);
    const current = editRef.current;
    setEdit(null);
    if (!current) return;

    if (!current.moved) {
      router.push(`/admin/bookings/${current.bookingId}`);
      return;
    }

    if (
      rangeHitsOccupied(
        occupiedRef.current,
        current.previewVehicleId,
        current.previewStart,
        current.previewEnd,
      )
    ) {
      return;
    }

    const booking = bookings.find((item) => item.id === current.bookingId);
    if (!booking) return;
    setPendingUpdate({
      booking,
      vehicleId: current.previewVehicleId,
      start: current.previewStart,
      end: current.previewEnd,
    });
  }

  function onCellUp() {
    if (editing.current) {
      finishBookingEdit();
      return;
    }
    finishCreateDrag();
  }

  function startBookingEdit(
    booking: OccupancyBooking,
    mode: BookingEditMode,
    grabIso: string,
  ) {
    creating.current = false;
    setDrag(null);
    editing.current = true;
    setInteractionActive(true);
    const grabOffsetDays = Math.max(
      0,
      Math.min(
        isoDaysBetween(booking.start_date, booking.end_date),
        isoDaysBetween(booking.start_date, grabIso),
      ),
    );
    const next: BookingEdit = {
      mode,
      bookingId: booking.id,
      originStart: booking.start_date,
      originEnd: booking.end_date,
      originVehicleId: booking.vehicle_id,
      grabOffsetDays,
      previewStart: booking.start_date,
      previewEnd: booking.end_date,
      previewVehicleId: booking.vehicle_id,
      moved: false,
    };
    editRef.current = next;
    setEdit(next);
  }

  useEffect(() => {
    function endPointer() {
      if (editing.current) {
        finishBookingEdit();
        return;
      }
      finishCreateDrag();
    }
    window.addEventListener("mouseup", endPointer);
    return () => window.removeEventListener("mouseup", endPointer);
    // finish helpers close over latest bookings via editRef / setState
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings, router]);

  const draftVehicle = draft
    ? vehicles.find((item) => item.id === draft.vehicleId) ?? null
    : null;

  const pendingVehicle = pendingUpdate
    ? vehicles.find((item) => item.id === pendingUpdate.vehicleId) ?? null
    : null;

  const activeSelection = drag
    ? normalizeRange(drag.start, drag.end)
    : null;

  function renderBookingBar(
    booking: OccupancyBooking,
    opts?: { isPreview?: boolean },
  ) {
    const visibleStart =
      booking.start_date < rangeStart ? rangeStart : booking.start_date;
    const visibleEnd =
      booking.end_date > rangeEnd ? rangeEnd : booking.end_date;
    if (visibleEnd < rangeStart || visibleStart > rangeEnd) {
      return null;
    }
    const left = isoDaysBetween(rangeStart, visibleStart);
    const span = isoDaysBetween(visibleStart, visibleEnd) + 1;
    const isAnfrage = booking.booking_status === "anfrage";
    const isPreview = Boolean(opts?.isPreview);
    const showLeftHandle = booking.start_date >= rangeStart && !isPreview;
    const showRightHandle = booking.end_date <= rangeEnd && !isPreview;

    return (
      <div
        key={`${booking.id}${isPreview ? "-preview" : ""}`}
        className={cn(
          "absolute top-2 z-[5] flex h-10 items-stretch overflow-hidden rounded-md text-[11px] font-semibold text-white shadow-sm",
          isAnfrage ? "bg-violet-500" : "bg-sky-600",
          isPreview && "ring-2 ring-amber-300 ring-offset-1",
          edit?.bookingId === booking.id && !isPreview && "opacity-40",
          interactionActive && "pointer-events-none",
        )}
        style={{
          left: `${left * cellW + 2}px`,
          width: `${Math.max(span * cellW - 4, 28)}px`,
        }}
        title={`${booking.booking_number} · ${booking.customer_name}\nZiehen = verschieben, Ränder = verlängern/kürzen, Klick = öffnen`}
      >
        {showLeftHandle ? (
          <button
            type="button"
            aria-label="Startdatum anpassen"
            className="w-2 shrink-0 cursor-ew-resize bg-black/20 hover:bg-black/35"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              startBookingEdit(booking, "resize-start", booking.start_date);
            }}
          />
        ) : null}
        <button
          type="button"
          className="flex min-w-0 flex-1 cursor-grab items-center px-1 active:cursor-grabbing"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const rect = e.currentTarget.parentElement?.getBoundingClientRect();
            let grabIso = booking.start_date;
            if (rect) {
              const offsetX = e.clientX - rect.left;
              const dayOffset = Math.max(
                0,
                Math.min(span - 1, Math.floor(offsetX / cellW)),
              );
              grabIso = addDays(visibleStart, dayOffset);
            }
            startBookingEdit(booking, "move", grabIso);
          }}
        >
          <span className="truncate">
            {booking.booking_number} · {booking.customer_name}
          </span>
        </button>
        {showRightHandle ? (
          <button
            type="button"
            aria-label="Enddatum anpassen"
            className="w-2 shrink-0 cursor-ew-resize bg-black/20 hover:bg-black/35"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              startBookingEdit(booking, "resize-end", booking.end_date);
            }}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4 select-none">
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div
          className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
          role="tablist"
          aria-label="Ansicht"
        >
          {VIEW_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={view === option.value}
              onClick={() => switchView(option.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition",
                view === option.value
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" onClick={() => goPeriod(-1)}>
            ←
          </Button>
          <p className="min-w-[12rem] text-center font-[family-name:var(--font-syne)] text-lg font-semibold">
            {periodLabel}
          </p>
          <Button type="button" variant="secondary" onClick={() => goPeriod(1)}>
            →
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              startNav(() => {
                router.push(occupancyHref({ view, date: today }));
              })
            }
          >
            Heute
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
        <p className="max-w-sm text-xs text-slate-500">
          Neu: freie Tage ziehen (belegte stoppen). Bestehend: verschieben /
          Ränder — Belegungen blocken live.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-auto">
          <div
            className="min-w-max"
            style={{ width: `${220 + days.length * cellW}px` }}
          >
            <div className="sticky top-0 z-20 flex border-b border-slate-200 bg-slate-50">
              <div className="sticky left-0 z-30 flex w-[220px] shrink-0 items-end border-r border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Fahrzeug
              </div>
              <div className="flex">
                {days.map((day) => (
                  <div
                    key={day.iso}
                    style={{ width: cellW }}
                    className={cn(
                      "flex shrink-0 flex-col items-center border-r border-slate-100 px-0.5 py-1 text-[10px]",
                      day.isWeekend && "bg-slate-100/80",
                      day.isToday && "bg-emerald-100",
                    )}
                    title={`${day.weekday} ${formatDateDe(day.iso)} · KW ${day.week}`}
                  >
                    {view !== "day" ? (
                      <span className="text-slate-400">KW{day.week}</span>
                    ) : null}
                    <span className="font-semibold text-slate-700">
                      {day.weekday}
                    </span>
                    <span
                      className={cn(
                        "text-slate-800",
                        view === "day" && "text-sm font-semibold",
                      )}
                    >
                      {view === "day" ? formatDateDe(day.iso) : day.day}
                    </span>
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
                      edit?.previewVehicleId === vehicle.id &&
                        edit.moved &&
                        "bg-amber-50/50",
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
                        const occupied = isDayOccupied(
                          occupiedByVehicle,
                          vehicle.id,
                          day.iso,
                        );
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
                            title={
                              occupied
                                ? "Belegt"
                                : `${day.weekday} ${formatDateDe(day.iso)}`
                            }
                            style={{ width: cellW }}
                            className={cn(
                              "shrink-0 border-r border-slate-100",
                              day.isWeekend && "bg-slate-50",
                              day.isToday && "bg-emerald-50",
                              occupied &&
                                "cursor-not-allowed bg-[repeating-linear-gradient(135deg,#fecaca_0_2px,transparent_2px_6px)] bg-rose-50/80",
                              inSelection && "bg-amber-200/70",
                            )}
                          />
                        );
                      })}

                      {rowBookings.map((booking) =>
                        renderBookingBar(booking, {
                          isPreview: edit?.bookingId === booking.id,
                        }),
                      )}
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

      {pendingUpdate ? (
        <UpdateBookingDialog
          pending={pendingUpdate}
          vehicle={pendingVehicle}
          onClose={() => setPendingUpdate(null)}
        />
      ) : null}
    </div>
  );
}
