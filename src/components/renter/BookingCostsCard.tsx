"use client";

import type { RenterBookingExtra } from "@/lib/data/renter";
import { formatEuro } from "@/lib/utils/format";
import { ShieldCheck, Sparkles } from "lucide-react";

type BookingCostsCardProps = {
  extras: RenterBookingExtra[];
  depositEur: number | null;
  depositPaid: boolean;
  rentalPrice: number | null;
};

function pricingHint(pricingType: string | null): string | null {
  switch (pricingType) {
    case "per_day":
      return "pro Tag";
    case "per_booking":
      return "pro Buchung";
    case "once":
      return "einmalig";
    default:
      return null;
  }
}

export function BookingCostsCard({
  extras,
  depositEur,
  depositPaid,
  rentalPrice,
}: BookingCostsCardProps) {
  const hasExtras = extras.length > 0;
  const hasDeposit = depositEur != null && depositEur > 0;
  if (!hasExtras && !hasDeposit && rentalPrice == null) return null;

  return (
    <section className="carwo-rise overflow-hidden rounded-2xl border border-carwo-border bg-white">
      <div className="border-b border-carwo-border/80 px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Deine Buchung
        </h2>
        {rentalPrice != null ? (
          <p className="mt-2 flex items-baseline justify-between gap-3">
            <span className="text-sm text-slate-600">Mietpreis</span>
            <span className="text-base font-semibold tabular-nums text-carwo-ink">
              {formatEuro(rentalPrice)}
            </span>
          </p>
        ) : null}
      </div>

      {hasExtras ? (
        <div className="border-b border-carwo-border/80 px-4 py-3">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-carwo-yellow" aria-hidden />
            <h3 className="text-sm font-semibold text-carwo-ink">
              Zusatzleistungen
            </h3>
          </div>
          <ul className="space-y-2">
            {extras.map((extra) => {
              const hint = pricingHint(extra.pricingType);
              return (
                <li
                  key={extra.id}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-carwo-ink">
                      {extra.quantity > 1 ? `${extra.quantity}× ` : null}
                      {extra.name}
                    </span>
                    {hint ? (
                      <span className="text-xs text-slate-500">{hint}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-slate-700">
                    {formatEuro(extra.lineTotal)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {hasDeposit ? (
        <div className="flex items-start gap-3 px-4 py-3">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-carwo-yellow"
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-sm font-semibold text-carwo-ink">Kaution</h3>
              <span className="text-sm font-semibold tabular-nums text-carwo-ink">
                {formatEuro(depositEur)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {depositPaid
                ? "Kaution ist eingegangen."
                : "Fällig am Abholtag – wird nach Rückgabe zurückerstattet, sofern keine Schäden."}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
