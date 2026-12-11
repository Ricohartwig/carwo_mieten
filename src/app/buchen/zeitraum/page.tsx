import { BookingPriceSummary } from "@/components/booking/BookingPriceSummary";
import { BookingShell } from "@/components/booking/BookingShell";
import { ContactCard } from "@/components/booking/ContactCard";
import { PeriodForm } from "@/components/booking/PeriodForm";
import { evaluateRentalRules } from "@/lib/admin/rental-rules";
import {
  getCategoryDetail,
  getPublicRentalSettings,
  publicRulesFromSettings,
  resolvePublicBasePrice,
} from "@/lib/booking/data";
import { parseBookingSearchParams } from "@/lib/booking/params";
import {
  addDaysIso,
  parseEuroSetting,
  rentalDayCount,
} from "@/lib/booking/pricing";
import { isMietklasseCode, mietklasseLabel } from "@/lib/mietklassen";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import { connection } from "next/server";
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

  await connection();
  const today = berlinTodayIsoDate();
  const occupancyStart = today;
  /** Genug Horizont für Monatswechsel im Kalender (~13 Monate). */
  const occupancyEnd = addDaysIso(today, 400);
  const priceEnd =
    query.end && query.end > (query.start || today)
      ? query.end
      : addDaysIso(query.start || today, Math.max(settings.min_rental_days, 1));

  const detail = await getCategoryDetail({
    category,
    start: occupancyStart,
    end: occupancyEnd,
  });

  const price = await resolvePublicBasePrice({
    category,
    start: query.start || today,
    end: priceEnd,
    flatDailyRate: detail?.dailyRate ?? null,
  });

  const days = rentalDayCount(query.start || today, priceEnd);
  const handoverFee = parseEuroSetting(settings.handover_fee_eur);

  return (
    <BookingShell
      step="zeitraum"
      embed={query.embed}
      backHref={`/buchen${query.embed ? "?embed=1" : ""}`}
    >
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-8">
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
            occupiedDates={detail?.occupiedDates ?? []}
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
            notes={[
              `Abholung ab ${settings.default_pickup_time}, Rückgabe bis ${settings.default_return_time}.`,
            ]}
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
