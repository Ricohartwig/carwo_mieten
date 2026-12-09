"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type SearchBarProps = {
  stationName: string;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  embed?: boolean;
  families?: string;
  groups?: string;
};

export function SearchBar({
  stationName,
  start,
  end,
  startTime,
  endTime,
  embed = false,
  families = "",
  groups = "",
}: SearchBarProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState(end);
  const [fromTime, setFromTime] = useState(startTime);
  const [toTime, setToTime] = useState(endTime);

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const qs = new URLSearchParams();
    qs.set("start", from);
    qs.set("end", to);
    qs.set("startTime", fromTime);
    qs.set("endTime", toTime);
    if (families) qs.set("families", families);
    if (groups) qs.set("groups", groups);
    if (embed) qs.set("embed", "1");
    startTransition(() => {
      router.push(`/buchen?${qs.toString()}`);
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="carwo-rise grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:grid-cols-[1.1fr_1fr_1fr_auto] sm:items-end"
    >
      <label className="block text-xs font-medium text-slate-500">
        Station
        <input
          readOnly
          value={stationName}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-carwo-ink"
        />
      </label>
      <label className="block text-xs font-medium text-slate-500">
        Von
        <div className="mt-1.5 flex gap-2">
          <input
            type="date"
            required
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-carwo-ink"
          />
          <input
            type="time"
            required
            value={fromTime}
            onChange={(e) => setFromTime(e.target.value)}
            className="w-[7.5rem] shrink-0 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-sm text-carwo-ink"
          />
        </div>
      </label>
      <label className="block text-xs font-medium text-slate-500">
        Bis
        <div className="mt-1.5 flex gap-2">
          <input
            type="date"
            required
            value={to}
            min={from}
            onChange={(e) => setTo(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-carwo-ink"
          />
          <input
            type="time"
            required
            value={toTime}
            onChange={(e) => setToTime(e.target.value)}
            className="w-[7.5rem] shrink-0 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-sm text-carwo-ink"
          />
        </div>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-carwo-ink px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        <Search className="h-4 w-4 text-carwo-yellow" />
        {pending ? "Suche…" : "Finden"}
      </button>
    </form>
  );
}
