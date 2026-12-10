import { BookingAvailability } from "@/components/booking/AvailabilityCalendar";
import { BookingPriceSummary } from "@/components/booking/BookingPriceSummary";
import { BookingShell } from "@/components/booking/BookingShell";
import { ContactCard } from "@/components/booking/ContactCard";
import { VehiclePicker } from "@/components/booking/VehiclePicker";
import {
  getCategoryDetail,
  getPublicRentalSettings,
  resolvePublicBasePrice,
} from "@/lib/booking/data";
import { buildBookingQuery, parseBookingSearchParams } from "@/lib/booking/params";
import { parseEuroSetting, rentalDayCount } from "@/lib/booking/pricing";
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
  const handoverFee = parseEuroSetting(settings.handover_fee_eur);

  const backQs = buildBookingQuery({
    category: detail.category,
    start: query.start,
    end: query.end,
    startTime: query.startTime,
    endTime: query.endTime,
    embed: query.embed,
  });

  const days = rentalDayCount(query.start, query.end);

  return (
    <BookingShell
      step="fahrzeug"
      embed={query.embed}
      backHref={`/buchen/zeitraum?${backQs}`}
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(280px,0.85fr)]">
        <div className="space-y-8">
          <header className="carwo-rise">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
              {detail.familyLabel}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {mietklasseLabel(detail.category)}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              Wähle den Camper, der zu deiner Tour passt – nur freie Fahrzeuge
              für deinen Zeitraum.
            </p>
          </header>

          <section className="carwo-rise-delay">
            <BookingAvailability
              start={query.start}
              end={query.end}
              occupiedDates={detail.occupiedDates}
            />
          </section>

          <VehiclePicker
            category={detail.category}
            start={query.start}
            end={query.end}
            startTime={query.startTime}
            endTime={query.endTime}
            vehicles={detail.availableVehicles}
            baseTotal={price.baseTotal}
            dailyRate={price.dailyRate}
            days={days}
            seasonal={price.seasonal}
            embed={query.embed}
          />
        </div>

        <div className="space-y-8">
          <BookingPriceSummary
            days={days}
            baseTotal={price.baseTotal}
            dailyRate={price.dailyRate}
            seasonal={price.seasonal}
            missingSeasonRates={price.missingSeasonRates}
            segments={price.segments}
            handoverFee={handoverFee}
            minRentalDays={settings.min_rental_days}
            bookingLeadDays={settings.booking_lead_days}
            depositEur={settings.deposit_eur}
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
