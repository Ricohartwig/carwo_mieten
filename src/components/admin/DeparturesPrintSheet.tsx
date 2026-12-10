import type { DeparturePrintItem } from "@/lib/admin/data";
import { formatEuroExact } from "@/lib/booking/pricing";
import { DAMAGE_REPORT_KINDS } from "@/types/database";
import { formatDateDe, formatDateRangeDe } from "@/lib/utils/format";

type Props = {
  date: string;
  items: DeparturePrintItem[];
};

function kindLabel(kind: string) {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

export function DeparturesPrintSheet({ date, items }: Props) {
  return (
    <article className="mx-auto max-w-[210mm] space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
      <header className="border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-3xl font-extrabold tracking-tight text-slate-900">
              Car<span className="text-amber-500">Wo</span>
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Dresden · Am Galgenberg 46, 01257 Dresden
            </p>
          </div>
          <div className="text-right text-sm text-slate-600">
            <p className="font-semibold text-slate-900">Heutige Abfahrten</p>
            <p>{formatDateDe(date)}</p>
            <p className="mt-1 text-xs text-slate-500">
              {items.length} Vermietung{items.length === 1 ? "" : "en"}
            </p>
          </div>
        </div>
      </header>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
          Heute keine Abfahrten.
        </p>
      ) : (
        <ul className="space-y-6">
          {items.map((item, index) => {
            const { booking, openDamages, extras, equipment } = item;
            const vehicle = booking.vehicles;
            return (
              <li
                key={booking.id}
                className="break-inside-avoid border border-slate-200 p-4 print:border-slate-400"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Abfahrt {index + 1}
                      {booking.start_time ? ` · ${booking.start_time} Uhr` : ""}
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-slate-900">
                      {booking.customer_name}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {booking.booking_number}
                      {booking.customer_email
                        ? ` · ${booking.customer_email}`
                        : ""}
                    </p>
                  </div>
                  <p className="text-sm text-slate-700">
                    {formatDateRangeDe(booking.start_date, booking.end_date)}
                  </p>
                </div>

                <section className="mt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Fahrzeug
                  </h3>
                  <p className="mt-1 text-base font-semibold text-slate-900">
                    {vehicle?.name ?? "–"}
                  </p>
                  <p className="text-sm text-slate-600">
                    {[
                      vehicle?.internal_number,
                      vehicle?.license_plate,
                      vehicle?.category,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "–"}
                  </p>
                </section>

                <section className="mt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Offene Schäden
                  </h3>
                  {openDamages.length === 0 ? (
                    <p className="mt-1 text-sm text-slate-600">Keine offenen Schäden.</p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {openDamages.map((report) => (
                        <li
                          key={report.id}
                          className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-slate-800"
                        >
                          <p className="font-medium">
                            {kindLabel(report.kind)} · {report.status}
                          </p>
                          <p className="mt-0.5 text-slate-700">{report.note}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {report.bookings?.booking_number ?? "–"} ·{" "}
                            {formatDateDe(report.created_at.slice(0, 10))}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Extras
                    </h3>
                    {extras.length === 0 ? (
                      <p className="mt-1 text-sm text-slate-600">Keine Extras.</p>
                    ) : (
                      <ul className="mt-1 space-y-1 text-sm text-slate-800">
                        {extras.map((extra) => (
                          <li key={extra.id} className="flex justify-between gap-3">
                            <span>
                              {extra.quantity > 1 ? `${extra.quantity}× ` : ""}
                              {extra.rental_extras?.name ?? "Extra"}
                            </span>
                            <span className="tabular-nums text-slate-600">
                              {formatEuroExact(Number(extra.unit_price))}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Zubehör / Ausstattung
                    </h3>
                    {equipment.length === 0 ? (
                      <p className="mt-1 text-sm text-slate-600">
                        Kein Zubehör hinterlegt.
                      </p>
                    ) : (
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm text-slate-800">
                        {equipment.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
