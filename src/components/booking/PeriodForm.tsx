"use client";

import { rentalDayCount } from "@/lib/booking/pricing";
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
    <form
      onSubmit={onSubmit}
      className="carwo-rise space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Gewählt
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-carwo-ink">
          {categoryLabel}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{stationName}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-medium text-slate-500">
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
              className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              type="time"
              required
              value={fromTime}
              onChange={(e) => setFromTime(e.target.value)}
              className="w-[7rem] shrink-0 rounded-xl border border-slate-200 px-2 py-2.5 text-sm"
            />
          </div>
        </label>
        <label className="block text-xs font-medium text-slate-500">
          Mietende
          <div className="mt-1.5 flex gap-2">
            <input
              type="date"
              required
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
              className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              type="time"
              required
              value={toTime}
              onChange={(e) => setToTime(e.target.value)}
              className="w-[7rem] shrink-0 rounded-xl border border-slate-200 px-2 py-2.5 text-sm"
            />
          </div>
        </label>
      </div>

      <p className="text-sm text-slate-600">
        {days > 0 ? `${days} Miettage` : "Zeitraum prüfen"} · Mindestmietdauer{" "}
        {minRentalDays} Tage
      </p>

      {warnings.length > 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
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
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-carwo-ink px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {pending ? "Weiter…" : "Fahrzeuge anzeigen »"}
      </button>
    </form>
  );
}
