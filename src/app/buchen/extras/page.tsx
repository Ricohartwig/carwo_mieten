import { BookingShell } from "@/components/booking/BookingShell";
import { ContactCard } from "@/components/booking/ContactCard";
import { ExtrasPanel } from "@/components/booking/ExtrasPanel";
import {
  getCategoryDetail,
  getPublicRentalSettings,
  listActiveRentalExtras,
  resolvePublicBasePrice,
} from "@/lib/booking/data";
import { buildBookingQuery, parseBookingSearchParams } from "@/lib/booking/params";
import { parseEuroSetting } from "@/lib/booking/pricing";
import { isMietklasseCode, mietklasseLabel } from "@/lib/mietklassen";
import { formatDateDe } from "@/lib/utils/format";
import Link from "next/link";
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
  if (!category || !isMietklasseCode(category)) {
    redirect(`/buchen${query.embed ? "?embed=1" : ""}`);
  }

  const [detail, extras] = await Promise.all([
    getCategoryDetail({
      category,
      start: query.start,
      end: query.end,
    }),
    listActiveRentalExtras(),
  ]);

  const zeitraumQs = buildBookingQuery({
    category,
    start: query.start,
    end: query.end,
    startTime: query.startTime,
    endTime: query.endTime,
    embed: query.embed,
  });

  if (!detail) {
    redirect(`/buchen${query.embed ? "?embed=1" : ""}`);
  }

  if (detail.availableVehicles.length === 0) {
    return (
      <BookingShell
        step="extras"
        embed={query.embed}
        backHref={`/buchen/zeitraum?${zeitraumQs}`}
      >
        <div className="mx-auto max-w-xl space-y-6 carwo-rise">
          <div className="border border-dashed border-white/20 bg-white/5 px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-100">
              In diesem Zeitraum ist in {mietklasseLabel(category)} kein Camper
              frei.
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Zeitraum anpassen oder andere Klasse wählen – die Zuweisung
              erfolgt automatisch zum nächsten freien Fahrzeug.
            </p>
            <Link
              href={`/buchen/zeitraum?${zeitraumQs}`}
              className="mt-6 inline-flex min-h-11 items-center justify-center bg-carwo-yellow px-4 text-sm font-semibold text-carwo-ink"
            >
              Zeitraum ändern
            </Link>
          </div>
          <ContactCard
            name={settings.contact_name}
            email={settings.contact_email}
          />
        </div>
      </BookingShell>
    );
  }

  const price = await resolvePublicBasePrice({
    category,
    start: query.start,
    end: query.end,
    flatDailyRate: detail.dailyRate,
  });
  const handoverFee = parseEuroSetting(settings.handover_fee_eur);

  return (
    <BookingShell
      step="extras"
      embed={query.embed}
      backHref={`/buchen/zeitraum?${zeitraumQs}`}
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <aside className="carwo-rise text-sm text-slate-300">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
            Deine Auswahl
          </p>
          <p className="mt-2 text-base font-semibold text-white">
            {mietklasseLabel(category)}
            <span className="ml-2 text-sm font-normal text-slate-400">
              {category} · nächstes freies Fahrzeug
            </span>
          </p>
          <p className="mt-1 text-slate-400">
            {formatDateDe(query.start)} {query.startTime} →{" "}
            {formatDateDe(query.end)} {query.endTime}
          </p>
        </aside>
        <ExtrasPanel
          category={category}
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
