"use client";

import { buildBookingQuery } from "@/lib/booking/params";
import {
  formatEuroExact,
  pricingTypeLabel,
  rentalDayCount,
} from "@/lib/booking/pricing";
import type { RentalExtra } from "@/types/database";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type ExtrasPanelProps = {
  category: string;
  vehicleId: string;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  baseTotal: number | null;
  dailyRate: number | null;
  seasonal: boolean;
  extras: RentalExtra[];
  initialExtraIds: string[];
  depositEur: string;
  paymentNote: string;
  embed?: boolean;
};

export function ExtrasPanel({
  category,
  vehicleId,
  start,
  end,
  startTime,
  endTime,
  baseTotal,
  dailyRate,
  seasonal,
  extras,
  initialExtraIds,
  depositEur,
  paymentNote,
  embed = false,
}: ExtrasPanelProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<string[]>(initialExtraIds);
  const days = rentalDayCount(start, end);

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
    const qs = buildBookingQuery({
      category: category as never,
      start,
      end,
      startTime,
      endTime,
      vehicleId,
      extras: selected,
      embed,
    });
    startTransition(() => {
      router.push(`/buchen/checkout?${qs}`);
    });
  }

  return (
    <div className="carwo-rise space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
          Optional
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Noch was mitnehmen?
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Zusatzleistungen für deine Tour – jederzeit auch später nachbuchbar.
        </p>
      </div>

      <div className="border-b border-white/10 pb-4">
        <p className="text-xs text-slate-400">
          Mietpreis {seasonal ? "(Saison)" : ""}
        </p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-white">
          {baseTotal == null ? "auf Anfrage" : formatEuroExact(baseTotal)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {days > 0
            ? dailyRate == null
              ? `${days} Tage`
              : `${days} × ca. ${formatEuroExact(dailyRate)}`
            : "–"}
        </p>
      </div>

      {extras.length > 0 ? (
        <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
          {extras.map((extra) => {
            const checked = selected.includes(extra.id);
            return (
              <li key={extra.id}>
                <label
                  className={[
                    "flex cursor-pointer items-start gap-3 border px-3 py-3 transition",
                    checked
                      ? "border-carwo-yellow/60 bg-carwo-yellow/10"
                      : "border-white/10 bg-white/[0.03] hover:border-white/25",
                  ].join(" ")}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleExtra(extra.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-500 bg-transparent text-carwo-yellow focus:ring-carwo-yellow"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-white">
                      {extra.name}
                    </span>
                    {extra.description ? (
                      <span className="mt-0.5 block text-xs text-slate-400">
                        {extra.description}
                      </span>
                    ) : null}
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {pricingTypeLabel(extra.pricing_type)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-200">
                    {formatEuroExact(Number(extra.price))}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-slate-400">Keine Extras hinterlegt.</p>
      )}

      <div className="border-t border-white/10 pt-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Gesamt
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {days > 0 ? `${days} Miettage` : "–"}
              {extrasTotal > 0 ? ` · Extras ${formatEuroExact(extrasTotal)}` : ""}
            </p>
          </div>
          <p className="text-3xl font-semibold tabular-nums text-white">
            {grandTotal == null ? "auf Anfrage" : formatEuroExact(grandTotal)}
          </p>
        </div>
        {depositEur ? (
          <p className="mt-2 text-xs text-slate-500">Kaution: {depositEur} €</p>
        ) : null}
        {paymentNote ? (
          <p className="mt-1 text-xs text-slate-500">{paymentNote}</p>
        ) : null}
      </div>

      <button
        type="button"
        disabled={pending}
        onClick={continueCheckout}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-carwo-yellow px-5 text-base font-semibold text-carwo-ink transition hover:brightness-105 disabled:opacity-60"
      >
        {pending ? "Weiter…" : "Zur Anfrage"}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
