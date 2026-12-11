"use client";

import { BookingAvailability } from "@/components/booking/AvailabilityCalendar";
import { rentalDayCount } from "@/lib/booking/pricing";
import { formatDateDe } from "@/lib/utils/format";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type PeriodFormProps = {
  category: string;
  categoryLabel: string;
  stationName: string;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  minRentalDays: number;
  bookingLeadDays: number;
  shortRentalContactEmail: string;
  earliestStartDate: string;
  occupiedDates: string[];
  embed?: boolean;
};

const fieldClass =
  "carwo-datetime-field w-full min-w-0 rounded-none border px-3 py-2.5 text-sm outline-none transition";

function VisibleDateInput({
  id,
  label,
  value,
  min,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  min?: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <div
        className={`${fieldClass} pointer-events-none flex min-h-11 items-center gap-2`}
        aria-hidden
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-slate-500" />
        <span className={value ? "font-medium text-carwo-ink" : "text-slate-400"}>
          {value ? formatDateDe(value) : "Datum wählen"}
        </span>
      </div>
      <input
        id={id}
        type="date"
        required
        value={value}
        min={min}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}

export function PeriodForm({
  category,
  categoryLabel,
  stationName,
  start,
  end,
  startTime,
  endTime,
  minRentalDays,
  bookingLeadDays,
  shortRentalContactEmail,
  earliestStartDate,
  occupiedDates,
  embed = false,
}: PeriodFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState(end);
  const [fromTime, setFromTime] = useState(startTime);
  const [toTime, setToTime] = useState(endTime);

  const calendarMinDate = earliestStartDate || undefined;

  const days = rentalDayCount(from, to);
  const warnings = useMemo(() => {
    const list: string[] = [];
    if (days > 0 && days < minRentalDays) {
      list.push(
        `Mindestmietdauer: ${minRentalDays} Tage (aktuell ${days}). Kürzere Zeiten nur als Anfrage – Kontakt: ${shortRentalContactEmail}.`,
      );
    }
    if (bookingLeadDays > 0 && from < earliestStartDate) {
      list.push(
        `Buchungsvorlauf: Start frühestens ${earliestStartDate}. Kurzfristiger Wunsch ebenfalls als Anfrage.`,
      );
    }
    return list;
  }, [
    days,
    minRentalDays,
    shortRentalContactEmail,
    bookingLeadDays,
    from,
    earliestStartDate,
  ]);

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!from || !to || to < from) return;
    const qs = new URLSearchParams();
    qs.set("start", from);
    qs.set("end", to);
    qs.set("startTime", fromTime);
    qs.set("endTime", toTime);
    if (embed) qs.set("embed", "1");
    qs.set("category", category);
    startTransition(() => {
      router.push(`/buchen/extras?${qs.toString()}`);
    });
  }

  return (
    <form onSubmit={onSubmit} className="carwo-rise space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
          {stationName}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Wann geht’s los?
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
          Zeitraum für{" "}
          <span className="font-medium text-white">{categoryLabel}</span>{" "}
          festlegen – dann zeigen wir freie Camper.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="mietbeginn-date"
            className="block text-xs font-medium text-slate-400"
          >
            Mietbeginn
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <VisibleDateInput
              id="mietbeginn-date"
              label="Mietbeginn Datum"
              value={from}
              min={bookingLeadDays > 0 ? earliestStartDate : undefined}
              onChange={(next) => {
                setFrom(next);
                if (to < next) setTo(next);
              }}
            />
            <input
              type="time"
              required
              aria-label="Mietbeginn Uhrzeit"
              value={fromTime}
              onChange={(e) => setFromTime(e.target.value)}
              className={`${fieldClass} sm:w-[7.5rem] sm:shrink-0`}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="mietende-date"
            className="block text-xs font-medium text-slate-400"
          >
            Mietende
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <VisibleDateInput
              id="mietende-date"
              label="Mietende Datum"
              value={to}
              min={from}
              onChange={setTo}
            />
            <input
              type="time"
              required
              aria-label="Mietende Uhrzeit"
              value={toTime}
              onChange={(e) => setToTime(e.target.value)}
              className={`${fieldClass} sm:w-[7.5rem] sm:shrink-0`}
            />
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-300">
        {from && to ? (
          <>
            <span className="font-medium text-white">
              {formatDateDe(from)}
            </span>
            {" → "}
            <span className="font-medium text-white">{formatDateDe(to)}</span>
            {" · "}
          </>
        ) : null}
        {days > 0 ? (
          <>
            <span className="font-semibold text-carwo-yellow">{days}</span>{" "}
            Miettage · Mindestmietdauer {minRentalDays} Tage
          </>
        ) : (
          <>Zeitraum prüfen · Mindestmietdauer {minRentalDays} Tage</>
        )}
      </p>

      {warnings.length > 0 ? (
        <div className="border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          <ul className="list-disc space-y-1 pl-4">
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending || days <= 0}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-carwo-yellow px-5 text-base font-semibold text-carwo-ink transition hover:brightness-105 disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Weiter…" : "Freie Camper zeigen"}
        <ArrowRight className="h-4 w-4" />
      </button>

      <section className="carwo-rise-delay border-t border-white/10 pt-6">
        <BookingAvailability
          start={from}
          end={to}
          occupiedDates={occupiedDates}
          minDate={calendarMinDate}
          onRangeChange={({ start: nextStart, end: nextEnd }) => {
            setFrom(nextStart);
            setTo(nextEnd);
          }}
        />
        <p className="mt-3 text-xs text-slate-500">
          Belegt = in dieser Mietklasse ist an dem Tag kein Camper frei. Auswahl
          und Felder oben bleiben synchron.
        </p>
      </section>
    </form>
  );
}
