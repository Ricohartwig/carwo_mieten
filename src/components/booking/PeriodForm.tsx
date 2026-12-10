"use client";

import { rentalDayCount } from "@/lib/booking/pricing";
import { formatDateDe } from "@/lib/utils/format";
import { ArrowRight } from "lucide-react";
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
  embed?: boolean;
};

const fieldClass =
  "carwo-datetime-field w-full min-w-0 rounded-none border px-3 py-2.5 text-sm outline-none transition";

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
  embed = false,
}: PeriodFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState(end);
  const [fromTime, setFromTime] = useState(startTime);
  const [toTime, setToTime] = useState(endTime);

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
    startTransition(() => {
      router.push(`/buchen/${category}?${qs.toString()}`);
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
        <label className="block text-xs font-medium text-slate-400">
          Mietbeginn
          <div className="mt-1.5 flex gap-2">
            <input
              type="date"
              required
              value={from}
              min={bookingLeadDays > 0 ? earliestStartDate : undefined}
              onChange={(e) => {
                const next = e.target.value;
                setFrom(next);
                if (to < next) setTo(next);
              }}
              className={fieldClass}
            />
            <input
              type="time"
              required
              value={fromTime}
              onChange={(e) => setFromTime(e.target.value)}
              className={`${fieldClass} w-[7rem] shrink-0`}
            />
          </div>
        </label>
        <label className="block text-xs font-medium text-slate-400">
          Mietende
          <div className="mt-1.5 flex gap-2">
            <input
              type="date"
              required
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
              className={fieldClass}
            />
            <input
              type="time"
              required
              value={toTime}
              onChange={(e) => setToTime(e.target.value)}
              className={`${fieldClass} w-[7rem] shrink-0`}
            />
          </div>
        </label>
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
    </form>
  );
}
