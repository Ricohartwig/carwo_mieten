import { BookingShell } from "@/components/booking/BookingShell";
import { ContactCard } from "@/components/booking/ContactCard";
import { ExtrasPanel } from "@/components/booking/ExtrasPanel";
import {
  getCategoryDetail,
  getPublicRentalSettings,
  getPublicVehicleById,
  listActiveRentalExtras,
  resolvePublicBasePrice,
} from "@/lib/booking/data";
import { buildBookingQuery, parseBookingSearchParams } from "@/lib/booking/params";
import { parseEuroSetting } from "@/lib/booking/pricing";
import { isMietklasseCode, mietklasseLabel } from "@/lib/mietklassen";
import { formatDateDe } from "@/lib/utils/format";
import { redirect } from "next/navigation";

export default async function ExtrasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const settings = await getPublicRentalSettings();
  const query = parseBookingSearchParams(raw, {
    startTime: settings.default_pickup_time,
    endTime: settings.default_return_time,
    minRentalDays: settings.min_rental_days,
  });

  const category = query.category;
  if (!category || !isMietklasseCode(category) || !query.vehicleId) {
    redirect(`/buchen${query.embed ? "?embed=1" : ""}`);
  }

  const [detail, extras, vehicle] = await Promise.all([
    getCategoryDetail({
      category,
      start: query.start,
      end: query.end,
    }),
    listActiveRentalExtras(),
    getPublicVehicleById(query.vehicleId),
  ]);

  if (!detail || !vehicle || vehicle.category !== category) {
    redirect(
      `/buchen/${category}?${buildBookingQuery({
        start: query.start,
        end: query.end,
        startTime: query.startTime,
        endTime: query.endTime,
        category,
        embed: query.embed,
      })}`,
    );
  }

  const available = detail.availableVehicles.some((v) => v.id === vehicle.id);
  if (!available) {
    redirect(
      `/buchen/${category}?${buildBookingQuery({
        start: query.start,
        end: query.end,
        startTime: query.startTime,
        endTime: query.endTime,
        category,
        embed: query.embed,
      })}`,
    );
  }

  const price = await resolvePublicBasePrice({
    category,
    start: query.start,
    end: query.end,
    flatDailyRate: detail.dailyRate,
  });
  const handoverFee = parseEuroSetting(settings.handover_fee_eur);

  const backQs = buildBookingQuery({
    category,
    start: query.start,
    end: query.end,
    startTime: query.startTime,
    endTime: query.endTime,
    vehicleId: vehicle.id,
    embed: query.embed,
  });

  return (
    <BookingShell
      step="extras"
      embed={query.embed}
      backHref={`/buchen/${category}?${backQs}`}
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <aside className="carwo-rise text-sm text-slate-300">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
            Deine Auswahl
          </p>
          <p className="mt-2 text-base font-semibold text-white">
            {vehicle.name}
            <span className="ml-2 text-sm font-normal text-slate-400">
              {mietklasseLabel(category)}
            </span>
          </p>
          <p className="mt-1 text-slate-400">
            {formatDateDe(query.start)} {query.startTime} →{" "}
            {formatDateDe(query.end)} {query.endTime}
          </p>
        </aside>
        <ExtrasPanel
          category={category}
          vehicleId={vehicle.id}
          start={query.start}
          end={query.end}
          startTime={query.startTime}
          endTime={query.endTime}
          baseTotal={price.baseTotal}
          dailyRate={price.dailyRate}
          seasonal={price.seasonal}
          missingSeasonRates={price.missingSeasonRates}
          segments={price.segments}
          minRentalDays={settings.min_rental_days}
          bookingLeadDays={settings.booking_lead_days}
          extras={extras}
          initialExtraIds={query.extras}
          depositEur={settings.deposit_eur}
          handoverFee={handoverFee}
          paymentNote={settings.payment_note}
          embed={query.embed}
        />
        <ContactCard
          name={settings.contact_name}
          email={settings.contact_email}
        />
      </div>
    </BookingShell>
  );
}
