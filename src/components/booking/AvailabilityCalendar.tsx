import { parseIsoDateUtc } from "@/lib/booking/pricing";

type AvailabilityCalendarProps = {
  monthIso: string;
  occupiedDates: string[];
  rangeStart: string;
  rangeEnd: string;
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

function AvailabilityCalendar({
  monthIso,
  occupiedDates,
  rangeStart,
  rangeEnd,
}: AvailabilityCalendarProps) {
  const occupied = new Set(occupiedDates);
  const days = daysInMonth(monthIso);
  const offset = days[0] ? mondayOffset(days[0]) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
      <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
        {monthLabel(monthIso)}
      </p>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-slate-400">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: offset }).map((_, i) => (
          <span key={`pad-${i}`} />
        ))}
        {days.map((day) => {
          const busy = occupied.has(day);
          const inRange = day >= rangeStart && day <= rangeEnd;
          return (
            <span
              key={day}
              title={day}
              className={[
                "flex h-7 items-center justify-center rounded-md text-[11px] font-medium tabular-nums",
                inRange
                  ? "bg-carwo-ink text-carwo-yellow"
                  : busy
                    ? "bg-rose-100 text-rose-700"
                    : "bg-emerald-100 text-emerald-800",
              ].join(" ")}
            >
              {Number(day.slice(-2))}
            </span>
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
}: {
  start: string;
  end: string;
  occupiedDates: string[];
}) {
  const first = `${start.slice(0, 7)}-01`;
  const secondDate = parseIsoDateUtc(first);
  let second = first;
  if (secondDate) {
    secondDate.setUTCMonth(secondDate.getUTCMonth() + 1);
    second = secondDate.toISOString().slice(0, 10);
  }

  return (
    <div>
      <h2 className="text-sm font-semibold text-carwo-ink">Verfügbarkeit</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <AvailabilityCalendar
          monthIso={first}
          occupiedDates={occupiedDates}
          rangeStart={start}
          rangeEnd={end}
        />
        <AvailabilityCalendar
          monthIso={second}
          occupiedDates={occupiedDates}
          rangeStart={start}
          rangeEnd={end}
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-emerald-100 ring-1 ring-emerald-200" />
          Verfügbar
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-rose-100 ring-1 ring-rose-200" />
          Belegt
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-carwo-ink" />
          Auswahl
        </span>
      </div>
    </div>
  );
}
