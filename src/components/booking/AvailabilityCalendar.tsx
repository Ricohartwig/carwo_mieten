"use client";

import { parseIsoDateUtc } from "@/lib/booking/pricing";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

type MonthGridProps = {
  monthIso: string;
  occupiedDates: Set<string>;
  rangeStart: string;
  rangeEnd: string;
  minDate?: string;
  onDayPointerDown: (day: string, event: ReactPointerEvent<HTMLButtonElement>) => void;
};

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

function monthLabel(iso: string): string {
  const date = parseIsoDateUtc(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat("de-DE", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function daysInMonth(iso: string): string[] {
  const date = parseIsoDateUtc(`${iso.slice(0, 7)}-01`);
  if (!date) return [];
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const days: string[] = [];
  for (let d = 1; d <= count; d += 1) {
    days.push(
      `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    );
  }
  return days;
}

/** Montag = 0 … Sonntag = 6 */
function mondayOffset(iso: string): number {
  const date = parseIsoDateUtc(iso);
  if (!date) return 0;
  return (date.getUTCDay() + 6) % 7;
}

export function addMonthsIso(iso: string, months: number): string {
  const date = parseIsoDateUtc(`${iso.slice(0, 7)}-01`);
  if (!date) return iso;
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
}

function normalizeRange(a: string, b: string): { start: string; end: string } {
  if (!a) return { start: b, end: b };
  if (!b) return { start: a, end: a };
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

function AvailabilityMonthGrid({
  monthIso,
  occupiedDates,
  rangeStart,
  rangeEnd,
  minDate,
  onDayPointerDown,
}: MonthGridProps) {
  const days = daysInMonth(monthIso);
  const offset = days[0] ? mondayOffset(days[0]) : 0;

  return (
    <div className="border border-white/10 bg-white/[0.03] p-3">
      <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
        {monthLabel(monthIso)}
      </p>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-slate-500">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 touch-none">
        {Array.from({ length: offset }).map((_, i) => (
          <span key={`pad-${i}`} />
        ))}
        {days.map((day) => {
          const busy = occupiedDates.has(day);
          const inRange =
            Boolean(rangeStart && rangeEnd) &&
            day >= rangeStart &&
            day <= rangeEnd;
          const tooEarly = Boolean(minDate && day < minDate);
          return (
            <button
              key={day}
              type="button"
              data-cal-day={day}
              title={day}
              disabled={tooEarly}
              onPointerDown={(event) => onDayPointerDown(day, event)}
              className={[
                "flex h-7 select-none items-center justify-center text-[11px] font-medium tabular-nums transition",
                tooEarly
                  ? "cursor-not-allowed bg-white/5 text-slate-600"
                  : inRange
                    ? "cursor-pointer bg-carwo-yellow text-carwo-ink"
                    : busy
                      ? "cursor-pointer bg-rose-500/25 text-rose-100 hover:ring-1 hover:ring-rose-300/50"
                      : "cursor-pointer bg-emerald-500/20 text-emerald-100 hover:ring-1 hover:ring-emerald-300/50",
              ].join(" ")}
            >
              {Number(day.slice(-2))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BookingAvailability({
  start,
  end,
  occupiedDates,
  minDate,
  onRangeChange,
}: {
  start: string;
  end: string;
  occupiedDates: string[];
  minDate?: string;
  onRangeChange: (next: { start: string; end: string }) => void;
}) {
  const occupied = useMemo(() => new Set(occupiedDates), [occupiedDates]);
  const dragAnchorRef = useRef<string | null>(null);
  const draggingRef = useRef(false);
  const minDateRef = useRef(minDate);
  const onRangeChangeRef = useRef(onRangeChange);
  minDateRef.current = minDate;
  onRangeChangeRef.current = onRangeChange;

  const initialView = `${(start || minDate || new Date().toISOString().slice(0, 10)).slice(0, 7)}-01`;
  const [viewMonth, setViewMonth] = useState(initialView);

  useEffect(() => {
    if (!start) return;
    const startMonth = `${start.slice(0, 7)}-01`;
    const viewEnd = addMonthsIso(viewMonth, 2);
    if (start < viewMonth || start >= viewEnd) {
      setViewMonth(startMonth);
    }
  }, [start, viewMonth]);

  const secondMonth = addMonthsIso(viewMonth, 1);
  const minMonth = minDate ? `${minDate.slice(0, 7)}-01` : undefined;
  const canGoPrev = !minMonth || addMonthsIso(viewMonth, -1) >= minMonth;

  const applyDragDay = useCallback((day: string) => {
    const min = minDateRef.current;
    if (min && day < min) return;
    const anchor = dragAnchorRef.current ?? day;
    onRangeChangeRef.current(normalizeRange(anchor, day));
  }, []);

  const onDayPointerDown = useCallback(
    (day: string, event: ReactPointerEvent<HTMLButtonElement>) => {
      if (minDateRef.current && day < minDateRef.current) return;
      event.preventDefault();
      draggingRef.current = true;
      dragAnchorRef.current = day;
      event.currentTarget.setPointerCapture(event.pointerId);
      onRangeChangeRef.current({ start: day, end: day });
    },
    [],
  );

  useEffect(() => {
    function onPointerMove(event: PointerEvent) {
      if (!draggingRef.current) return;
      const el = document.elementFromPoint(event.clientX, event.clientY);
      const dayBtn = el?.closest?.("[data-cal-day]") as HTMLElement | null;
      const day = dayBtn?.dataset?.calDay;
      if (day) applyDragDay(day);
    }
    function endDrag() {
      draggingRef.current = false;
      dragAnchorRef.current = null;
    }
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [applyDragDay]);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-white">Verfügbarkeit</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Vorheriger Monat"
            disabled={!canGoPrev}
            onClick={() => setViewMonth((m) => addMonthsIso(m, -1))}
            className="inline-flex h-9 w-9 items-center justify-center border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Nächster Monat"
            onClick={() => setViewMonth((m) => addMonthsIso(m, 1))}
            className="inline-flex h-9 w-9 items-center justify-center border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/10"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Tage ziehen zum Zeitraum wählen · Monate mit den Pfeilen wechseln
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <AvailabilityMonthGrid
          monthIso={viewMonth}
          occupiedDates={occupied}
          rangeStart={start}
          rangeEnd={end}
          minDate={minDate}
          onDayPointerDown={onDayPointerDown}
        />
        <AvailabilityMonthGrid
          monthIso={secondMonth}
          occupiedDates={occupied}
          rangeStart={start}
          rangeEnd={end}
          minDate={minDate}
          onDayPointerDown={onDayPointerDown}
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 bg-emerald-500/30 ring-1 ring-emerald-400/40" />
          Verfügbar
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 bg-rose-500/30 ring-1 ring-rose-400/40" />
          Belegt
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 bg-carwo-yellow" />
          Auswahl
        </span>
      </div>
    </div>
  );
}
