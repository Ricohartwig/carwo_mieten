import { BookingShell } from "@/components/booking/BookingShell";
import { CheckoutForm } from "@/components/booking/CheckoutForm";
import { ContactCard } from "@/components/booking/ContactCard";
import {
  getCategoryDetail,
  getPublicRentalSettings,
  listActiveRentalExtras,
  resolvePublicBasePrice,
} from "@/lib/booking/data";
import { buildBookingQuery, parseBookingSearchParams } from "@/lib/booking/params";
import { computeBookingPrice, parseEuroSetting } from "@/lib/booking/pricing";
import { isMietklasseCode, mietklasseLabel } from "@/lib/mietklassen";
import { formatDateDe } from "@/lib/utils/format";
import { redirect } from "next/navigation";

export default async function CheckoutPage({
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

  if (!detail || detail.availableVehicles.length === 0) {
    redirect(
      `/buchen/extras?${buildBookingQuery({
        category,
        start: query.start,
        end: query.end,
        startTime: query.startTime,
        endTime: query.endTime,
        extras: query.extras,
        embed: query.embed,
      })}`,
    );
  }

  const resolved = await resolvePublicBasePrice({
    category,
    start: query.start,
    end: query.end,
    flatDailyRate: detail.dailyRate,
  });

  const handoverFee = parseEuroSetting(settings.handover_fee_eur);
  const price = computeBookingPrice({
    startDate: query.start,
    endDate: query.end,
    dailyRate: resolved.dailyRate,
    baseTotalOverride: resolved.baseTotal,
    handoverFeeEur: handoverFee,
    extras,
    selectedExtraIds: query.extras,
  });

  const backQs = buildBookingQuery({
    category,
    start: query.start,
    end: query.end,
    startTime: query.startTime,
    endTime: query.endTime,
    extras: query.extras,
    embed: query.embed,
  });

  return (
    <BookingShell
      step="daten"
      embed={query.embed}
      backHref={`/buchen/extras?${backQs}`}
    >
      <div className="mx-auto grid max-w-4xl gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
        <CheckoutForm
          category={category}
          start={query.start}
          end={query.end}
          startTime={query.startTime}
          endTime={query.endTime}
          extrasCsv={query.extras.join(",")}
          embed={query.embed}
          paymentNote={settings.payment_note}
          depositEur={settings.deposit_eur}
          handoverFee={price.handoverFee}
          grandTotal={price.grandTotal}
          days={price.days}
          categoryLabel={mietklasseLabel(category)}
          stationName={settings.station_name}
          startLabel={formatDateDe(query.start)}
          endLabel={formatDateDe(query.end)}
          extraLines={price.extraLines.map((line) => ({
            name: line.name,
            lineTotal: line.lineTotal,
          }))}
          baseTotal={price.baseTotal}
        />
        <div className="space-y-8">
          <aside className="carwo-rise-delay text-sm text-slate-300">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
              Zeitraum
            </p>
            <p className="mt-3 leading-relaxed">
              {formatDateDe(query.start)} {query.startTime}
              <br />
              bis {formatDateDe(query.end)} {query.endTime}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Fahrzeug: nächstes freies aus {category}
            </p>
            {resolved.seasonal ? (
              <p className="mt-1 text-xs text-slate-500">Saisonpreis berechnet</p>
            ) : null}
          </aside>
          <ContactCard
            name={settings.contact_name}
            email={settings.contact_email}
          />
        </div>
      </div>
    </BookingShell>
  );
}
