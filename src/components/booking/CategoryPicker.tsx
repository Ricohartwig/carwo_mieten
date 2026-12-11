import type { CategoryOffer } from "@/lib/booking/data";
import { buildBookingQuery } from "@/lib/booking/params";
import { formatEuroExact } from "@/lib/booking/pricing";
import { ArrowRight, MapPin } from "lucide-react";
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
      <div className="border border-dashed border-white/20 bg-white/5 px-5 py-12 text-center">
        <p className="text-sm font-medium text-slate-200">
          Derzeit keine Mietklassen verfügbar.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {offers.map((offer, index) => {
        const qs = buildBookingQuery({
          category: offer.category,
          embed,
        });
        const href = `/buchen/zeitraum?${qs}`;

        return (
          <li
            key={offer.category}
            className="carwo-rise group relative overflow-hidden"
            style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
          >
            <Link
              href={href}
              className="relative flex min-h-[20rem] flex-col justify-end outline-none focus-visible:ring-2 focus-visible:ring-carwo-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1220]"
            >
              <div className="absolute inset-0 bg-[#0c1220]">
                {offer.sampleImageUrl ? (
                  <div className="absolute inset-x-[5%] top-[5%] bottom-[12%]">
                    <Image
                      src={offer.sampleImageUrl}
                      alt={offer.sampleName ?? offer.category}
                      fill
                      className="object-contain object-center transition duration-700 group-hover:scale-[1.02]"
                      sizes="(max-width: 640px) 100vw, 50vw"
                      unoptimized
                    />
                  </div>
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c1220] via-[#0c1220]/45 to-transparent" />
              </div>

              <div className="relative z-10 space-y-2 p-5">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-carwo-yellow">
                  <MapPin className="h-3 w-3" />
                  {stationName} · {offer.category}
                </p>
                <h3 className="text-2xl font-semibold tracking-tight text-white">
                  {offer.familyLabel}
                </h3>
                {offer.sampleName ? (
                  <p className="text-sm text-slate-200/90">{offer.sampleName}</p>
                ) : null}
                <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                  <div>
                    <p className="text-sm text-slate-300">
                      {offer.vehicleCount === 0
                        ? "Aktuell kein Fahrzeug"
                        : `${offer.vehicleCount} Camper bereit`}
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-white">
                      {offer.dailyRate == null
                        ? "Preis auf Anfrage"
                        : `ab ${formatEuroExact(offer.dailyRate)} / Tag`}
                    </p>
                  </div>
                  <span className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-carwo-yellow transition group-hover:gap-2.5">
                    Auswählen
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
