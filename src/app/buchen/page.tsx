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

  // Kategorie zuerst: Verfügbarkeit ohne festen Zeitraum (alle Units zählen).
  const offers = await listCategoryOffers({
    start: params.start,
    end: params.end,
    families: params.families,
    groups: params.groups,
  });

  return (
    <BookingShell step="kategorie" embed={params.embed}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-slate-500">CarWo Vermietung</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-carwo-ink sm:text-3xl">
            Kategorie wählen
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Wähle zuerst die Mietklasse. Danach Zeitraum, Fahrzeug und optionale
            Extras.
          </p>
        </div>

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
