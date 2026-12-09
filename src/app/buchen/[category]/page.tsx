import { BookingAvailability } from "@/components/booking/AvailabilityCalendar";
import { BookingShell } from "@/components/booking/BookingShell";
import { ContactCard } from "@/components/booking/ContactCard";
import { VehicleBookingPanel } from "@/components/booking/VehicleBookingPanel";
import {
  getCategoryDetail,
  getPublicRentalSettings,
  listActiveRentalExtras,
} from "@/lib/booking/data";
import { buildBookingQuery, parseBookingSearchParams } from "@/lib/booking/params";
import { mietklasseLabel } from "@/lib/mietklassen";
import Image from "next/image";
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
  });

  const [detail, extras] = await Promise.all([
    getCategoryDetail({
      category,
      start: query.start,
      end: query.end,
    }),
    listActiveRentalExtras(),
  ]);

  if (!detail) notFound();

  const backQs = buildBookingQuery({
    start: query.start,
    end: query.end,
    startTime: query.startTime,
    endTime: query.endTime,
    families: query.families,
    groups: query.groups,
    embed: query.embed,
  });

  const vehicle = detail.vehicle;

  return (
    <BookingShell
      step="fahrzeug"
      embed={query.embed}
      backHref={`/buchen?${backQs}`}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="space-y-6">
          <section className="carwo-rise overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
            <div className="relative aspect-[16/10] bg-slate-100">
              {vehicle?.main_image_url ? (
                <Image
                  src={vehicle.main_image_url}
                  alt={vehicle.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  priority
                  unoptimized
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  Kein Bild
                </div>
              )}
              <span className="absolute bottom-3 left-3 rounded-lg bg-carwo-ink px-2.5 py-1 text-sm font-semibold text-carwo-yellow">
                {detail.category}
              </span>
            </div>
            <div className="p-5">
              <h1 className="text-2xl font-semibold tracking-tight text-carwo-ink">
                {mietklasseLabel(detail.category)}
              </h1>
              {vehicle?.name ? (
                <p className="mt-1 text-sm text-slate-600">{vehicle.name}</p>
              ) : null}

              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <Spec label="Typ" value={detail.familyLabel} />
                <Spec label="Kraftstoff" value={vehicle?.fuel_type} />
                <Spec label="Getriebe" value={vehicle?.transmission} />
                <Spec
                  label="Führerschein"
                  value={vehicle?.required_license}
                />
                <Spec
                  label="Schlafplätze"
                  value={
                    vehicle?.sleeping_places != null
                      ? String(vehicle.sleeping_places)
                      : null
                  }
                />
                <Spec
                  label="Sitzplätze mit Gurt"
                  value={
                    vehicle?.seats_with_belt != null
                      ? String(vehicle.seats_with_belt)
                      : null
                  }
                />
              </dl>
            </div>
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
          <VehicleBookingPanel
            category={detail.category}
            stationName={settings.station_name}
            start={query.start}
            end={query.end}
            startTime={query.startTime}
            endTime={query.endTime}
            dailyRate={detail.dailyRate}
            extras={extras}
            initialExtraIds={query.extras}
            availableCount={detail.availableVehicles.length}
            paymentNote={settings.payment_note}
            depositEur={settings.deposit_eur}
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

function Spec({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2.5">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm font-medium text-carwo-ink">
        {value?.trim() || "–"}
      </dd>
    </div>
  );
}
