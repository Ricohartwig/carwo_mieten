import { BookingShell } from "@/components/booking/BookingShell";
import { CategoryPicker } from "@/components/booking/CategoryPicker";
import { ContactCard } from "@/components/booking/ContactCard";
import {
  getPublicRentalSettings,
  listCategoryOffers,
} from "@/lib/booking/data";
import { parseBookingSearchParams } from "@/lib/booking/params";

export default async function BuchenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const settings = await getPublicRentalSettings();
  const params = parseBookingSearchParams(raw, {
    startTime: settings.default_pickup_time,
    endTime: settings.default_return_time,
    minRentalDays: settings.min_rental_days,
  });

  const offers = await listCategoryOffers({
    start: params.start,
    end: params.end,
    families: params.families,
    groups: params.groups,
  });

  return (
    <BookingShell step="kategorie" embed={params.embed}>
      <div className="space-y-8">
        <header className="carwo-rise max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-carwo-yellow">
            CarWo Dresden
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Camper mieten.
            <span className="mt-1 block text-carwo-yellow">Deine Route.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
            Wähle die Mietklasse – danach Zeitraum, Camper und optionale Extras.
            Kein Katalog-Tool, sondern direkt von CarWo.
          </p>
        </header>

        <CategoryPicker
          offers={offers}
          stationName={settings.station_name}
          embed={params.embed}
        />

        <ContactCard
          name={settings.contact_name}
          email={settings.contact_email}
        />
      </div>
    </BookingShell>
  );
}
