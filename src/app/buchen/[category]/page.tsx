import { buildBookingQuery, parseBookingSearchParams } from "@/lib/booking/params";
import { getPublicRentalSettings } from "@/lib/booking/data";
import { isMietklasseCode } from "@/lib/mietklassen";
import { redirect } from "next/navigation";

/** Alte Fahrzeug-URL: weiterleiten – Buchung nur noch nach Kategorie. */
export default async function CategoryBookingRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { category: rawCategory } = await params;
  const category = rawCategory.toUpperCase();
  const raw = await searchParams;
  const settings = await getPublicRentalSettings();
  const query = parseBookingSearchParams(raw, {
    startTime: settings.default_pickup_time,
    endTime: settings.default_return_time,
    minRentalDays: settings.min_rental_days,
  });

  if (!isMietklasseCode(category)) {
    redirect(`/buchen${query.embed ? "?embed=1" : ""}`);
  }

  const qs = buildBookingQuery({
    category,
    start: query.start,
    end: query.end,
    startTime: query.startTime,
    endTime: query.endTime,
    extras: query.extras,
    embed: query.embed,
  });

  redirect(`/buchen/extras?${qs}`);
}
