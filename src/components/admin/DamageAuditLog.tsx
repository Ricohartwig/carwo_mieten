import type { DamageReportWithRelations } from "@/lib/admin/data";
import { DAMAGE_REPORT_KINDS } from "@/types/database";

function kindLabel(kind: string) {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

function formatBerlin(iso: string | null): string {
  if (!iso) return "–";
  return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
}

export function DamageAuditLog({
  reports,
}: {
  reports: DamageReportWithRelations[];
}) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Behoben-Protokoll
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Wer Schaden auf „behoben“ gesetzt hat – inkl. Bestätigung der
          Schadenrechnung (Europe/Berlin).
        </p>
      </div>

      {reports.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-6 text-sm text-slate-600">
          Noch keine behobenen Schäden mit Audit-Eintrag.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Behoben am</th>
                  <th className="px-4 py-3 font-semibold">Admin</th>
                  <th className="px-4 py-3 font-semibold">Rechnung</th>
                  <th className="px-4 py-3 font-semibold">Vorgang</th>
                  <th className="px-4 py-3 font-semibold">Fahrzeug</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr
                    key={report.id}
                    className="border-t border-slate-100 align-top"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                      {formatBerlin(report.closed_at)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {report.closed_by_email ?? "–"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {report.invoice_confirmed_at ? (
                        <>
                          <p className="font-medium text-emerald-800">
                            Bestätigt
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatBerlin(report.invoice_confirmed_at)}
                            {report.invoice_confirmed_by_email
                              ? ` · ${report.invoice_confirmed_by_email}`
                              : ""}
                          </p>
                        </>
                      ) : (
                        "–"
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <p className="font-medium text-slate-900">
                        {report.bookings?.booking_number ?? "Buchung"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {kindLabel(report.kind)} ·{" "}
                        {report.bookings?.customer_name ?? "–"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {report.vehicles?.name ?? "–"}
                      {report.vehicles?.license_plate
                        ? ` · ${report.vehicles.license_plate}`
                        : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
