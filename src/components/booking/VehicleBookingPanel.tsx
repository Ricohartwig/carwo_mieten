"use client";

import {
  formatEuroExact,
  pricingTypeLabel,
  rentalDayCount,
} from "@/lib/booking/pricing";
import type { RentalExtra } from "@/types/database";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type VehicleBookingPanelProps = {
  category: string;
  stationName: string;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  dailyRate: number | null;
  extras: RentalExtra[];
  initialExtraIds: string[];
  availableCount: number;
  paymentNote: string;
  depositEur: string;
  embed?: boolean;
};

export function VehicleBookingPanel({
  category,
  stationName,
  start,
  end,
  startTime,
  endTime,
  dailyRate,
  extras,
  initialExtraIds,
  availableCount,
  paymentNote,
  depositEur,
  embed = false,
}: VehicleBookingPanelProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState(end);
  const [fromTime, setFromTime] = useState(startTime);
  const [toTime, setToTime] = useState(endTime);
  const [selected, setSelected] = useState<string[]>(initialExtraIds);

  const days = rentalDayCount(from, to);
  const baseTotal =
    dailyRate == null || days <= 0 ? null : dailyRate * days;

  const extrasTotal = useMemo(() => {
    const set = new Set(selected);
    return extras
      .filter((extra) => set.has(extra.id))
      .reduce((sum, extra) => {
        const price = Number(extra.price) || 0;
        if (extra.pricing_type === "per_day") {
          return sum + price * Math.max(days, 1);
        }
        return sum + price;
      }, 0);
  }, [selected, extras, days]);

  const grandTotal =
    baseTotal == null ? null : Math.round((baseTotal + extrasTotal) * 100) / 100;

  function toggleExtra(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function continueCheckout() {
    const qs = new URLSearchParams();
    qs.set("category", category);
    qs.set("start", from);
    qs.set("end", to);
    qs.set("startTime", fromTime);
    qs.set("endTime", toTime);
    if (selected.length) qs.set("extras", selected.join(","));
    if (embed) qs.set("embed", "1");
    startTransition(() => {
      router.push(`/buchen/checkout?${qs.toString()}`);
    });
  }

  return (
    <div className="carwo-rise rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
      <h2 className="text-lg font-semibold tracking-tight text-carwo-ink">
        Jetzt buchen in {stationName}
      </h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-medium text-slate-500">
          Mietbeginn
          <div className="mt-1.5 flex gap-2">
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              type="time"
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
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
              className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              type="time"
              value={toTime}
              onChange={(e) => setToTime(e.target.value)}
              className="w-[7rem] shrink-0 rounded-xl border border-slate-200 px-2 py-2.5 text-sm"
            />
          </div>
        </label>
      </div>

      <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Mietpreis
        </p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-carwo-ink tabular-nums">
          {baseTotal == null ? "auf Anfrage" : formatEuroExact(baseTotal)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {days > 0
            ? dailyRate == null
              ? `${days} Tage · Tagessatz noch nicht hinterlegt`
              : `${days} × ${formatEuroExact(dailyRate)}`
            : "Zeitraum prüfen"}
        </p>
      </div>

      {extras.length > 0 ? (
        <ul className="mt-5 max-h-64 space-y-2 overflow-y-auto pr-1">
          {extras.map((extra) => {
            const checked = selected.includes(extra.id);
            return (
              <li key={extra.id}>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 px-3 py-2.5 hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleExtra(extra.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-carwo-ink focus:ring-carwo-yellow"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-carwo-ink">
                      {extra.name}
                    </span>
                    {extra.description ? (
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {extra.description}
                      </span>
                    ) : null}
                    <span className="mt-0.5 block text-xs text-slate-400">
                      {pricingTypeLabel(extra.pricing_type)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-700">
                    {formatEuroExact(Number(extra.price))}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-slate-500">
          Noch keine Extras hinterlegt.
        </p>
      )}

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Gesamt
            </p>
            <p className="text-sm text-slate-500">
              {days > 0 ? `${days} Nächte` : "–"}
            </p>
          </div>
          <p className="text-2xl font-semibold tracking-tight text-carwo-ink tabular-nums">
            {grandTotal == null ? "auf Anfrage" : formatEuroExact(grandTotal)}
          </p>
        </div>
        {depositEur ? (
          <p className="mt-1 text-xs text-slate-500">Kaution: {depositEur}</p>
        ) : null}
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          {paymentNote}
        </p>
      </div>

      <button
        type="button"
        disabled={pending || availableCount <= 0 || days <= 0}
        onClick={continueCheckout}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-carwo-yellow px-4 text-base font-semibold text-carwo-ink transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {availableCount <= 0
          ? "Im Zeitraum nicht verfügbar"
          : pending
            ? "Weiter…"
            : "Fortfahren"}
      </button>
    </div>
  );
}
