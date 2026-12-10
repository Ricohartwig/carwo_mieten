import { AdminPrintToolbar } from "@/components/admin/AdminPrintToolbar";
import { loadDamageExport } from "@/lib/admin/export-reports";
import { DAMAGE_REPORT_KINDS } from "@/types/database";
import { formatDateDe } from "@/lib/utils/format";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Schäden drucken" };
export const instant = false;

function kindLabel(kind: string) {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

export default async function PrintSchaedenPage() {
  const pack = await loadDamageExport(true);

  return (
    <div>
      <AdminPrintToolbar
        title="Offene Schäden drucken"
        description="Alle Schäden außer Status geschlossen."
      />
      <article className="mx-auto max-w-[210mm] space-y-5 rounded-2xl border border-slate-200 bg-white p-6 print:max-w-none print:border-0 print:p-0">
        <header className="border-b border-slate-200 pb-4">
          <p className="text-2xl font-extrabold text-slate-900">
            Car<span className="text-amber-500">Wo</span> · Offene Schäden
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Stand {formatDateDe(pack.today)} · {pack.reports.length} Einträge
          </p>
        </header>

        {pack.reports.length === 0 ? (
          <p className="text-sm text-slate-600">Keine offenen Schäden.</p>
        ) : (
          <ul className="space-y-3">
            {pack.reports.map((report) => (
              <li
                key={report.id}
                className="break-inside-avoid border border-slate-200 p-3 text-sm"
              >
                <p className="font-semibold text-slate-900">
                  {kindLabel(report.kind)} · {report.status}
                </p>
                <p className="mt-1 text-slate-700">
                  {report.vehicles?.name ?? "Fahrzeug"}
                  {report.vehicles?.license_plate
                    ? ` · ${report.vehicles.license_plate}`
                    : ""}
                </p>
                <p className="mt-1 text-slate-800">{report.note}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {report.bookings?.booking_number ?? "–"} ·{" "}
                  {report.bookings?.customer_name ?? "–"} ·{" "}
                  {formatDateDe(report.created_at.slice(0, 10))}
                </p>
              </li>
            ))}
          </ul>
        )}
      </article>
    </div>
  );
}
