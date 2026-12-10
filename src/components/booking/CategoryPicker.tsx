import type { CategoryOffer } from "@/lib/booking/data";
import { buildBookingQuery } from "@/lib/booking/params";
import { formatEuroExact } from "@/lib/booking/pricing";
import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type CategoryPickerProps = {
  offers: CategoryOffer[];
  stationName: string;
  embed?: boolean;
};

export function CategoryPicker({
  offers,
  stationName,
  embed = false,
}: CategoryPickerProps) {
  if (offers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 py-10 text-center">
        <p className="text-sm font-medium text-slate-700">
          Derzeit keine Mietklassen verfügbar.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {offers.map((offer, index) => {
        const qs = buildBookingQuery({
          category: offer.category,
          embed,
        });
        const href = `/buchen/zeitraum?${qs}`;

        return (
          <li
            key={offer.category}
            className="carwo-rise overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5"
            style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
          >
            <Link href={href} className="flex h-full flex-col">
              <div className="relative aspect-[16/10] bg-slate-100">
                {offer.sampleImageUrl ? (
                  <Image
                    src={offer.sampleImageUrl}
                    alt={offer.sampleName ?? offer.category}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 50vw"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">
                    {offer.category}
                  </div>
                )}
                <span className="absolute bottom-3 left-3 rounded-lg bg-carwo-ink px-2.5 py-1 text-sm font-semibold text-carwo-yellow">
                  {offer.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold tracking-tight text-carwo-ink">
                    {offer.familyLabel}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    <MapPin className="h-3 w-3 text-carwo-yellow" />
                    {stationName}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {offer.vehicleCount === 0
                    ? "Derzeit kein Fahrzeug in dieser Gruppe"
                    : `${offer.vehicleCount} Fahrzeug${offer.vehicleCount === 1 ? "" : "e"}`}
                </p>
                <p className="mt-auto pt-2 text-sm font-semibold text-slate-700">
                  {offer.dailyRate == null
                    ? "Preis auf Anfrage"
                    : `ab ${formatEuroExact(offer.dailyRate)} / Tag`}
                </p>
                <span className="inline-flex min-h-10 items-center justify-center rounded-xl bg-carwo-ink px-4 text-sm font-semibold text-white">
                  Auswählen »
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
