import type { CategoryOffer } from "@/lib/booking/data";
import { buildBookingQuery } from "@/lib/booking/params";
import { formatEuroExact } from "@/lib/booking/pricing";
import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type CategoryResultsProps = {
  offers: CategoryOffer[];
  stationName: string;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  embed?: boolean;
  families: string[];
  groups: string[];
};

export function CategoryResults({
  offers,
  stationName,
  start,
  end,
  startTime,
  endTime,
  embed = false,
  families,
  groups,
}: CategoryResultsProps) {
  if (offers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 py-10 text-center">
        <p className="text-sm font-medium text-slate-700">
          Keine Mietklassen für diese Filter.
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Filter zurücksetzen oder Zeitraum anpassen.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {offers.map((offer, index) => {
        const href = `/buchen/zeitraum?${buildBookingQuery({
          category: offer.category,
          start,
          end,
          startTime,
          endTime,
          families: families as never,
          groups: groups as never,
          embed,
        })}`;
        const available = offer.availableCount > 0;

        return (
          <li
            key={offer.category}
            className="carwo-rise overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5"
            style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
          >
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#0c1220] sm:h-28 sm:w-40">
                {offer.sampleImageUrl ? (
                  <div className="absolute inset-[5%]">
                    <Image
                      src={offer.sampleImageUrl}
                      alt={offer.sampleName ?? offer.category}
                      fill
                      className="object-contain object-center"
                      sizes="160px"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs font-medium text-slate-400">
                    {offer.category}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold tracking-tight text-carwo-ink">
                    {offer.category}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    <MapPin className="h-3 w-3 text-carwo-yellow" />
                    {stationName}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {offer.familyLabel}
                  {offer.sampleName ? ` · ${offer.sampleName}` : ""}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {offer.vehicleCount === 0
                    ? "Derzeit kein Fahrzeug in dieser Gruppe"
                    : available
                      ? `${offer.availableCount} von ${offer.vehicleCount} verfügbar`
                      : `Im Zeitraum ausgebucht (${offer.vehicleCount} Fahrzeuge)`}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                <p className="text-sm font-semibold text-slate-700">
                  {offer.dailyRate == null
                    ? "Preis auf Anfrage"
                    : `ab ${formatEuroExact(offer.dailyRate)} täglich`}
                </p>
                <Link
                  href={href}
                  className={[
                    "inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition",
                    available
                      ? "bg-carwo-ink text-white hover:bg-slate-800"
                      : "bg-slate-200 text-slate-600 hover:bg-slate-300",
                  ].join(" ")}
                >
                  Details & Buchung »
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
