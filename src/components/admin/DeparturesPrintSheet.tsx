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
    <article className="mx-auto max-w-[210mm] bg-white print:max-w-none">
      <header className="mb-2 flex items-center justify-between gap-3 border-b border-slate-900 bg-slate-900 px-3 py-2 print:mb-1.5 print:px-2 print:py-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/carwo-logo-weiss.png"
          alt="CarWo"
          className="h-8 w-auto print:h-7"
        />
        <p className="text-xs tabular-nums text-white/80">{formatDateDe(date)}</p>
      </header>

      {items.length === 0 ? (
        <p className="border border-dashed border-slate-300 px-3 py-6 text-center text-sm text-slate-600">
          Keine Abfahrten an diesem Tag.
        </p>
      ) : (
        <ul className="space-y-2 print:space-y-1.5">
          {items.map((item, index) => {
            const { booking, openDamages, extras } = item;
            const vehicle = booking.vehicles;
            return (
              <li
                key={booking.id}
                className="break-inside-avoid border border-slate-400 px-2.5 py-2 print:px-2 print:py-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Abfahrt {index + 1}
                    {booking.start_time ? ` · ${booking.start_time} Uhr` : ""}
                  </p>
                  <p className="text-xs text-slate-700">
                    {formatDateRangeDe(booking.start_date, booking.end_date)}
                  </p>
                </div>

                <p className="mt-0.5 text-sm font-semibold leading-tight text-slate-900">
                  {booking.customer_name}
                </p>
                <p className="text-xs leading-snug text-slate-600">
                  {booking.booking_number}
                  {booking.customer_email
                    ? ` · ${booking.customer_email}`
                    : ""}
                </p>

                <div className="mt-1.5 grid gap-2 sm:grid-cols-[1fr_1.1fr] print:grid-cols-[1fr_1.1fr]">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Fahrzeug
                    </p>
                    <p className="text-sm font-semibold leading-tight text-slate-900">
                      {vehicle?.name ?? "–"}
                    </p>
                    <p className="text-xs text-slate-600">
                      {[
                        vehicle?.internal_number,
                        vehicle?.license_plate,
                        vehicle?.category,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "–"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Extras
                    </p>
                    {extras.length === 0 ? (
                      <p className="text-xs text-slate-600">Keine</p>
                    ) : (
                      <ul className="space-y-0.5 text-xs text-slate-800">
                        {extras.map((extra) => (
                          <li
                            key={extra.id}
                            className="flex justify-between gap-2"
                          >
                            <span className="min-w-0 truncate">
                              {extra.quantity > 1 ? `${extra.quantity}× ` : ""}
                              {extra.rental_extras?.name ?? "Extra"}
                            </span>
                            <span className="shrink-0 tabular-nums text-slate-600">
                              {formatEuroExact(Number(extra.unit_price))}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="mt-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Offene Schäden
                  </p>
                  {openDamages.length === 0 ? (
                    <p className="text-xs text-slate-600">Keine</p>
                  ) : (
                    <ul className="mt-0.5 space-y-0.5">
                      {openDamages.map((report) => (
                        <li
                          key={report.id}
                          className="border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-xs leading-snug text-slate-800"
                        >
                          <span className="font-medium">
                            {kindLabel(report.kind)} · {report.status}
                          </span>
                          {report.note ? ` — ${report.note}` : ""}
                          <span className="text-slate-500">
                            {" "}
                            · {report.bookings?.booking_number ?? "–"} ·{" "}
                            {formatDateDe(report.created_at.slice(0, 10))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
