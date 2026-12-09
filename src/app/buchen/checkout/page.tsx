import { BookingShell } from "@/components/booking/BookingShell";
import { CheckoutForm } from "@/components/booking/CheckoutForm";
import { ContactCard } from "@/components/booking/ContactCard";
import {
  getCategoryDetail,
  getPublicRentalSettings,
  listActiveRentalExtras,
} from "@/lib/booking/data";
import { buildBookingQuery, parseBookingSearchParams } from "@/lib/booking/params";
import { computeBookingPrice } from "@/lib/booking/pricing";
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
  });

  const categoryRaw = Array.isArray(raw.category)
    ? String(raw.category[0] ?? "")
    : String(raw.category ?? "");
  const category = categoryRaw.trim().toUpperCase();

  if (!isMietklasseCode(category)) {
    redirect(`/buchen?${buildBookingQuery(query)}`);
  }

  const [detail, extras] = await Promise.all([
    getCategoryDetail({
      category,
      start: query.start,
      end: query.end,
    }),
    listActiveRentalExtras(),
  ]);

  if (!detail) {
    redirect(`/buchen?${buildBookingQuery(query)}`);
  }

  const price = computeBookingPrice({
    startDate: query.start,
    endDate: query.end,
    dailyRate: detail.dailyRate,
    extras,
    selectedExtraIds: query.extras,
  });

  const backQs = buildBookingQuery({
    ...query,
    extras: query.extras,
  });

  return (
    <BookingShell
      step="daten"
      embed={query.embed}
      backHref={`/buchen/${category}?${backQs}`}
    >
      <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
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
          grandTotal={price.grandTotal}
          days={price.days}
          vehicleLabel={mietklasseLabel(category)}
          stationName={settings.station_name}
          startLabel={formatDateDe(query.start)}
          endLabel={formatDateDe(query.end)}
          extraLines={price.extraLines.map((line) => ({
            name: line.name,
            lineTotal: line.lineTotal,
          }))}
          baseTotal={price.baseTotal}
        />
        <div className="space-y-4">
          <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 text-sm text-slate-600 shadow-sm shadow-slate-900/5">
            <p className="font-semibold text-carwo-ink">Zeitraum</p>
            <p className="mt-2">
              {formatDateDe(query.start)} {query.startTime}
              <br />
              bis {formatDateDe(query.end)} {query.endTime}
            </p>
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
