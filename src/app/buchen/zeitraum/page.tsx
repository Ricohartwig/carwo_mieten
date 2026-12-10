import { BookingShell } from "@/components/booking/BookingShell";
import { ContactCard } from "@/components/booking/ContactCard";
import { PeriodForm } from "@/components/booking/PeriodForm";
import { evaluateRentalRules } from "@/lib/admin/rental-rules";
import {
  getPublicRentalSettings,
  publicRulesFromSettings,
} from "@/lib/booking/data";
import { parseBookingSearchParams } from "@/lib/booking/params";
import { isMietklasseCode, mietklasseLabel } from "@/lib/mietklassen";
import { redirect } from "next/navigation";

export default async function ZeitraumPage({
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

  const rules = publicRulesFromSettings(settings);
  const evaluation = evaluateRentalRules({
    startDate: query.start,
    endDate: query.end,
    rules,
  });

  return (
    <BookingShell
      step="zeitraum"
      embed={query.embed}
      backHref={`/buchen${query.embed ? "?embed=1" : ""}`}
    >
      <div className="mx-auto grid max-w-3xl gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
        <PeriodForm
          category={category}
          categoryLabel={mietklasseLabel(category)}
          stationName={settings.station_name}
          start={query.start}
          end={query.end}
          startTime={query.startTime}
          endTime={query.endTime}
          minRentalDays={settings.min_rental_days}
          bookingLeadDays={settings.booking_lead_days}
          shortRentalContactEmail={settings.short_rental_contact_email}
          earliestStartDate={evaluation.earliestStartDate}
          embed={query.embed}
        />
        <div className="space-y-8">
          <aside className="carwo-rise-delay text-sm text-slate-300">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
              Hinweise
            </p>
            <p className="mt-3 leading-relaxed">
              Abholung standardmäßig ab {settings.default_pickup_time}, Rückgabe
              bis {settings.default_return_time}.
            </p>
            <p className="mt-3 leading-relaxed">
              Unter {settings.min_rental_days} Miettage ist die Buchung nur als
              Anfrage möglich (
              <a
                className="text-carwo-yellow underline underline-offset-2"
                href={`mailto:${settings.short_rental_contact_email}`}
              >
                {settings.short_rental_contact_email}
              </a>
              ).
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
