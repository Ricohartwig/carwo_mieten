import { AdminPrintToolbar } from "@/components/admin/AdminPrintToolbar";
import { loadOpenPaymentsExport } from "@/lib/admin/export-reports";
import { formatEuroExact } from "@/lib/booking/pricing";
import { formatDateDe } from "@/lib/utils/format";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Offene Posten drucken" };
export const instant = false;

export default async function PrintOffenePostenPage() {
  const pack = await loadOpenPaymentsExport();

  return (
    <div>
      <AdminPrintToolbar
        title="Offene Posten drucken"
        description="Unbezahlte Anzahlung, Restzahlung und Kaution."
      />
      <article className="mx-auto max-w-[210mm] space-y-5 rounded-2xl border border-slate-200 bg-white p-6 print:max-w-none print:border-0 print:p-0">
        <header className="border-b border-slate-200 pb-4">
          <p className="text-2xl font-extrabold text-slate-900">
            Car<span className="text-amber-500">Wo</span> · Offene Posten
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Stand {formatDateDe(pack.today)} · {pack.rows.length} Buchungen
          </p>
        </header>

        {pack.rows.length === 0 ? (
          <p className="text-sm text-slate-600">Keine offenen Posten.</p>
        ) : (
          <ul className="space-y-3">
            {pack.rows.map((row) => (
              <li
                key={row.booking.id}
                className="break-inside-avoid border border-slate-200 p-3 text-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {row.booking.booking_number} · {row.booking.customer_name}
                    </p>
                    <p className="text-slate-600">
                      {row.booking.vehicles?.name ?? "Fahrzeug"}
                    </p>
                  </div>
                  {row.overdue ? (
                    <span className="rounded bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800">
                      Überfällig
                    </span>
                  ) : null}
                </div>
                <ul className="mt-2 space-y-1 text-slate-700">
                  {row.schedule.map((item) => (
                    <li key={item.kind} className="flex justify-between gap-3">
                      <span>
                        {item.label}
                        {item.dueDate
                          ? ` · fällig ${formatDateDe(item.dueDate)}`
                          : ""}
                      </span>
                      <span className="tabular-nums">
                        {item.amount == null
                          ? "–"
                          : formatEuroExact(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </article>
    </div>
  );
}
