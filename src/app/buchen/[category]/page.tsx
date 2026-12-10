import { BookingAvailability } from "@/components/booking/AvailabilityCalendar";
import { BookingShell } from "@/components/booking/BookingShell";
import { ContactCard } from "@/components/booking/ContactCard";
import { VehiclePicker } from "@/components/booking/VehiclePicker";
import {
  getCategoryDetail,
  getPublicRentalSettings,
  resolvePublicBasePrice,
} from "@/lib/booking/data";
import { buildBookingQuery, parseBookingSearchParams } from "@/lib/booking/params";
import { rentalDayCount } from "@/lib/booking/pricing";
import { mietklasseLabel } from "@/lib/mietklassen";
import { notFound } from "next/navigation";

export default async function CategoryBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { category } = await params;
  const raw = await searchParams;
  const settings = await getPublicRentalSettings();
  const query = parseBookingSearchParams(raw, {
    startTime: settings.default_pickup_time,
    endTime: settings.default_return_time,
    minRentalDays: settings.min_rental_days,
  });

  const detail = await getCategoryDetail({
    category,
    start: query.start,
    end: query.end,
  });

  if (!detail) notFound();

  const price = await resolvePublicBasePrice({
    category: detail.category,
    start: query.start,
    end: query.end,
    flatDailyRate: detail.dailyRate,
  });

  const backQs = buildBookingQuery({
    category: detail.category,
    start: query.start,
    end: query.end,
    startTime: query.startTime,
    endTime: query.endTime,
    embed: query.embed,
  });

  return (
    <BookingShell
      step="fahrzeug"
      embed={query.embed}
      backHref={`/buchen/zeitraum?${backQs}`}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="space-y-6">
          <section className="carwo-rise rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
            <p className="text-sm font-medium text-slate-500">
              {detail.familyLabel}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-carwo-ink">
              {mietklasseLabel(detail.category)}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Wähle ein verfügbares Fahrzeug für deinen Zeitraum.
            </p>
          </section>

          <section className="carwo-rise-delay rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
            <BookingAvailability
              start={query.start}
              end={query.end}
              occupiedDates={detail.occupiedDates}
            />
          </section>
        </div>

        <div className="space-y-6">
          <VehiclePicker
            category={detail.category}
            start={query.start}
            end={query.end}
            startTime={query.startTime}
            endTime={query.endTime}
            vehicles={detail.availableVehicles}
            baseTotal={price.baseTotal}
            dailyRate={price.dailyRate}
            days={rentalDayCount(query.start, query.end)}
            seasonal={price.seasonal}
            embed={query.embed}
          />
          <ContactCard
            name={settings.contact_name}
            email={settings.contact_email}
          />
        </div>
      </div>
    </BookingShell>
  );
}
