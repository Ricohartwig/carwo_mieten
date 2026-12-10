import { AdminPrintToolbar } from "@/components/admin/AdminPrintToolbar";
import { loadOccupancyExport } from "@/lib/admin/export-reports";
import { formatDateDe, formatDateRangeDe } from "@/lib/utils/format";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Belegung drucken" };
export const instant = false;

export default async function PrintBelegungPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const monthRaw = Array.isArray(raw.month) ? raw.month[0] : raw.month;
  const pack = await loadOccupancyExport(monthRaw);

  return (
    <div>
      <AdminPrintToolbar
        title="Belegung drucken"
        description={`${pack.rangeStart} – ${pack.rangeEnd}`}
      />
      <article className="mx-auto max-w-[210mm] space-y-5 rounded-2xl border border-slate-200 bg-white p-6 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b border-slate-200 pb-4">
          <p className="text-2xl font-extrabold text-slate-900">
            Car<span className="text-amber-500">Wo</span> · Belegung
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {formatDateDe(pack.rangeStart)} – {formatDateDe(pack.rangeEnd)} ·{" "}
            {pack.vehicles.length} Fahrzeuge · {pack.bookings.length} Buchungen
          </p>
        </header>

        <ul className="space-y-4">
          {pack.vehicles.map((vehicle) => {
            const rows = pack.bookings.filter(
              (b) => b.vehicle_id === vehicle.id,
            );
            return (
              <li key={vehicle.id} className="break-inside-avoid border border-slate-200 p-3">
                <p className="font-semibold text-slate-900">
                  {vehicle.name}
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    {[vehicle.internal_number, vehicle.license_plate]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </p>
                {rows.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">Keine Buchung im Zeitraum.</p>
                ) : (
                  <ul className="mt-2 space-y-1 text-sm text-slate-700">
                    {rows.map((booking) => (
                      <li key={booking.id}>
                        {formatDateRangeDe(booking.start_date, booking.end_date)} ·{" "}
                        {booking.customer_name} · {booking.booking_number}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </article>
    </div>
  );
}
