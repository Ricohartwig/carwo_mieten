import { Badge } from "@/components/ui/Badge";
import { Card, CardTitle } from "@/components/ui/Card";
import type { VehicleHistory } from "@/lib/admin/data";
import {
  bookingStatusTone,
  formatDateDe,
  formatDateRangeDe,
} from "@/lib/utils/format";
import { DAMAGE_REPORT_KINDS } from "@/types/database";
import Link from "next/link";

function kindLabel(kind: string) {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

function formatBerlin(iso: string): string {
  return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
}

export function VehicleHistoryView({ history }: { history: VehicleHistory }) {
  const { vehicle, bookings, damages } = history;
  const pastRentals = bookings.filter((b) => b.status === "Beendet" || b.returned_at);
  const otherRentals = bookings.filter(
    (b) => b.status !== "Beendet" && !b.returned_at,
  );

  return (
    <div className="space-y-6">
      <Card className="space-y-2">
        <CardTitle>{vehicle.name}</CardTitle>
        <p className="text-sm text-slate-600">
          {[vehicle.internal_number, vehicle.license_plate]
            .filter(Boolean)
            .join(" · ") || "–"}
        </p>
        <p className="text-sm text-slate-600">
          Schäden und zurückliegende Mieten. Behobene Schäden bleiben hier
          sichtbar.
        </p>
      </Card>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold tracking-tight">
          Schäden ({damages.length})
        </h2>
        {damages.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-8 text-sm text-slate-600">
            Noch keine Schäden für dieses Fahrzeug.
          </p>
        ) : (
          <ul className="space-y-3">
            {damages.map((damage) => (
              <li
                key={damage.id}
                className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={damage.photo_url}
                  alt=""
                  className="h-24 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="accent">{kindLabel(damage.kind)}</Badge>
                    <Badge
                      tone={
                        damage.status === "geschlossen" ? "success" : "warning"
                      }
                    >
                      {damage.status === "geschlossen" ? "Behoben" : "Offen"}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {damage.bookings?.booking_number ?? "Buchung"} ·{" "}
                    {damage.bookings?.customer_name ?? "–"}
                  </p>
                  <p className="text-sm text-slate-800">{damage.note}</p>
                  <p className="text-xs text-slate-500">
                    Erstellt {formatBerlin(damage.created_at)}
                    {damage.closed_at
                      ? ` · behoben ${formatBerlin(damage.closed_at)}`
                      : ""}
                  </p>
                  {damage.bookings?.id ? (
                    <Link
                      href={`/admin/bookings/${damage.bookings.id}`}
                      className="inline-block text-sm font-medium text-slate-600 underline-offset-4 hover:underline"
                    >
                      Zur Vermietung
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold tracking-tight">
          Zurückliegende Mieten ({pastRentals.length})
        </h2>
        {pastRentals.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-8 text-sm text-slate-600">
            Noch keine beendeten oder zurückgenommenen Mieten.
          </p>
        ) : (
          <ul className="space-y-3">
            {pastRentals.map((booking) => (
              <li
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {booking.booking_number}
                    </p>
                    <p className="text-sm text-slate-600">
                      {booking.customer_name}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={bookingStatusTone(booking.status)}>
                      {booking.status}
                    </Badge>
                    {booking.returned_at ? (
                      <Badge tone="success">Rücknahme</Badge>
                    ) : null}
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-700">
                  {formatDateRangeDe(booking.start_date, booking.end_date)}
                </p>
                {booking.returned_at ? (
                  <p className="mt-1 text-xs text-slate-500">
                    Rücknahme {formatBerlin(booking.returned_at)}
                  </p>
                ) : null}
                <Link
                  href={`/admin/bookings/${booking.id}`}
                  className="mt-2 inline-block text-sm font-medium text-slate-600 underline-offset-4 hover:underline"
                >
                  Details
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {otherRentals.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold tracking-tight">
            Laufend / geplant ({otherRentals.length})
          </h2>
          <ul className="space-y-3">
            {otherRentals.map((booking) => (
              <li
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {booking.booking_number}
                    </p>
                    <p className="text-sm text-slate-600">
                      {booking.customer_name}
                    </p>
                  </div>
                  <Badge tone={bookingStatusTone(booking.status)}>
                    {booking.status}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-slate-700">
                  {formatDateRangeDe(booking.start_date, booking.end_date)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Start {formatDateDe(booking.start_date)}
                </p>
                <Link
                  href={`/admin/bookings/${booking.id}`}
                  className="mt-2 inline-block text-sm font-medium text-slate-600 underline-offset-4 hover:underline"
                >
                  Details / Rücknahme
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
