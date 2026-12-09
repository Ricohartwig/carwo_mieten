import { BookingShell } from "@/components/booking/BookingShell";
import { CategoryFilters } from "@/components/booking/CategoryFilters";
import { CategoryResults } from "@/components/booking/CategoryResults";
import { ContactCard } from "@/components/booking/ContactCard";
import { SearchBar } from "@/components/booking/SearchBar";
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
  });

  const offers = await listCategoryOffers({
    start: params.start,
    end: params.end,
    families: params.families,
    groups: params.groups,
  });

  return (
    <BookingShell step="suche" embed={params.embed}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-slate-500">CarWo Vermietung</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-carwo-ink sm:text-3xl">
            Camper finden
          </h1>
        </div>

        <SearchBar
          stationName={settings.station_name}
          start={params.start}
          end={params.end}
          startTime={params.startTime}
          endTime={params.endTime}
          embed={params.embed}
          families={params.families.join(",")}
          groups={params.groups.join(",")}
        />

        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <CategoryFilters
            start={params.start}
            end={params.end}
            startTime={params.startTime}
            endTime={params.endTime}
            selectedFamilies={params.families}
            selectedGroups={params.groups}
            embed={params.embed}
          />
          <div className="space-y-6">
            <CategoryResults
              offers={offers}
              stationName={settings.station_name}
              start={params.start}
              end={params.end}
              startTime={params.startTime}
              endTime={params.endTime}
              embed={params.embed}
              families={params.families}
              groups={params.groups}
            />
            <ContactCard
              name={settings.contact_name}
              email={settings.contact_email}
            />
          </div>
        </div>
      </div>
    </BookingShell>
  );
}
