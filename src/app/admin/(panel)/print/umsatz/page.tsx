import { AdminPrintToolbar } from "@/components/admin/AdminPrintToolbar";
import { loadRevenueExport } from "@/lib/admin/export-reports";
import { formatEuroExact } from "@/lib/booking/pricing";
import { formatDateDe, formatDateRangeDe } from "@/lib/utils/format";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Umsatz drucken" };
export const instant = false;

export default async function PrintUmsatzPage() {
  const pack = await loadRevenueExport();

  return (
    <div>
      <AdminPrintToolbar
        title="Umsatz drucken"
        description="Nicht stornierte Vermietungen mit hinterlegtem Mietpreis."
      />
      <article className="mx-auto max-w-[210mm] space-y-5 rounded-2xl border border-slate-200 bg-white p-6 print:max-w-none print:border-0 print:p-0">
        <header className="border-b border-slate-200 pb-4">
          <p className="text-2xl font-extrabold text-slate-900">
            Car<span className="text-amber-500">Wo</span> · Umsatz
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Stand {formatDateDe(pack.today)} · {pack.rows.length} Buchungen ·
            Summe {formatEuroExact(pack.total)}
          </p>
        </header>

        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-2">Buchung</th>
              <th className="py-2 pr-2">Mieter</th>
              <th className="py-2 pr-2">Zeitraum</th>
              <th className="py-2 text-right">Mietpreis</th>
            </tr>
          </thead>
          <tbody>
            {pack.rows.map((row) => (
              <tr key={row.booking.id} className="border-b border-slate-100">
                <td className="py-2 pr-2 font-medium text-slate-900">
                  {row.booking.booking_number}
                </td>
                <td className="py-2 pr-2 text-slate-700">
                  {row.booking.customer_name}
                </td>
                <td className="py-2 pr-2 text-slate-600">
                  {formatDateRangeDe(
                    row.booking.start_date,
                    row.booking.end_date,
                  )}
                </td>
                <td className="py-2 text-right tabular-nums text-slate-900">
                  {row.rentalPrice == null
                    ? "–"
                    : formatEuroExact(row.rentalPrice)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="pt-3 font-semibold text-slate-900">
                Summe
              </td>
              <td className="pt-3 text-right font-semibold tabular-nums text-slate-900">
                {formatEuroExact(pack.total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </article>
    </div>
  );
}
