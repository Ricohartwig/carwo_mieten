"use client";

import { closeDamageReportAction } from "@/app/admin/(panel)/damage-reports/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import type {
  BookingListItem,
  DamageReportWithRelations,
} from "@/lib/admin/data";
import { DAMAGE_REPORT_KINDS } from "@/types/database";
import { formatDateDe, formatDateRangeDe } from "@/lib/utils/format";
import {
  AlertTriangle,
  CalendarClock,
  History,
  MapPin,
  Printer,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

function kindLabel(kind: string) {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

function OpsBookingCard({
  booking,
  kind,
}: {
  booking: BookingListItem;
  kind: "departure" | "return";
}) {
  const isReturn = kind === "return";
  const timeLabel = isReturn ? booking.end_time : booking.start_time;
  const done = isReturn && Boolean(booking.returned_at);

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-900">{booking.booking_number}</p>
          <p className="text-sm text-slate-600">{booking.customer_name}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {booking.booking_status === "anfrage" ? (
            <Badge tone="neutral">Anfrage</Badge>
          ) : null}
          {done ? (
            <Badge tone="neutral">Erledigt</Badge>
          ) : (
            <Badge tone={isReturn ? "warning" : "accent"}>
              {isReturn ? "Rückgabe" : "Abfahrt"}
            </Badge>
          )}
        </div>
      </div>
      <p className="mt-2 text-sm font-medium text-slate-900">
        {booking.vehicles?.name ?? "–"}
      </p>
      <p className="text-xs text-slate-500">
        {[booking.vehicles?.internal_number, booking.vehicles?.license_plate]
          .filter(Boolean)
          .join(" · ") || "–"}
      </p>
      <p className="mt-1 text-sm text-slate-700">
        {formatDateRangeDe(booking.start_date, booking.end_date)}
        {timeLabel ? ` · ${timeLabel} Uhr` : null}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={`/admin/bookings/${booking.id}`}
          className="inline-flex min-h-11 items-center rounded-xl bg-amber-500 px-3 text-sm font-semibold text-slate-900 hover:bg-amber-400"
        >
          {isReturn && !done ? "Rücknahme" : "Öffnen"}
        </Link>
        {booking.vehicle_id ? (
          <Link
            href={`/admin/vehicles/${booking.vehicle_id}/history`}
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Historie
          </Link>
        ) : null}
      </div>
    </li>
  );
}

type Props = {
  openDamages: DamageReportWithRelations[];
  todaysDepartures: BookingListItem[];
  todaysReturns: BookingListItem[];
};

export function DashboardOpsSections({
  openDamages,
  todaysDepartures,
  todaysReturns,
}: Props) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const openReturns = todaysReturns.filter((b) => !b.returned_at).length;

  return (
    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
      <Card className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="inline-flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Offene Schäden
            </CardTitle>
            <p className="mt-1 text-sm text-slate-600">
              Bleiben offen, bis du hier „Behoben“ setzt – danach in der
              Fahrzeughistorie.
            </p>
          </div>
          <Badge tone={openDamages.length > 0 ? "warning" : "neutral"}>
            {openDamages.length}
          </Badge>
        </div>

        {flash ? (
          <p
            className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            role="status"
          >
            {flash}
          </p>
        ) : null}

        {openDamages.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600">
            Keine offenen Schäden.
          </p>
        ) : (
          <ul className="space-y-3">
            {openDamages.map((report) => (
              <li
                key={report.id}
                className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.photo_url}
                  alt=""
                  className="h-20 w-20 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="accent">{kindLabel(report.kind)}</Badge>
                    <Badge tone="warning">{report.status}</Badge>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {report.vehicles?.name ?? "Fahrzeug"}
                    {report.vehicles?.license_plate
                      ? ` · ${report.vehicles.license_plate}`
                      : ""}
                  </p>
                  <p className="text-sm text-slate-700 line-clamp-2">
                    {report.note}
                  </p>
                  <p className="text-xs text-slate-500">
                    {report.bookings?.booking_number ?? "Buchung"} ·{" "}
                    {report.bookings?.customer_name ?? "–"} ·{" "}
                    {formatDateDe(report.created_at.slice(0, 10))}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="md"
                      disabled={pending && pendingId === report.id}
                      onClick={() => {
                        setPendingId(report.id);
                        startTransition(async () => {
                          const result = await closeDamageReportAction(
                            report.id,
                          );
                          setFlash(result.success ?? result.error ?? null);
                          router.refresh();
                          setPendingId(null);
                        });
                      }}
                    >
                      Behoben
                    </Button>
                    <Link
                      href="/admin/damage-reports"
                      className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      Chat
                    </Link>
                    {report.vehicle_id ? (
                      <Link
                        href={`/admin/vehicles/${report.vehicle_id}/history`}
                        className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        <History className="h-3.5 w-3.5" />
                        Historie
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="inline-flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-amber-600" />
              Heutige Abfahrten
            </CardTitle>
            <p className="mt-1 text-sm text-slate-600">
              Vermietungen mit Start heute (Europe/Berlin).
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge tone={todaysDepartures.length > 0 ? "accent" : "neutral"}>
              {todaysDepartures.length}
            </Badge>
            <Link
              href="/admin/print/abfahrten"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" />
              PDF
            </Link>
          </div>
        </div>

        {todaysDepartures.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600">
            Heute keine Abfahrten.
          </p>
        ) : (
          <ul className="space-y-3">
            {todaysDepartures.map((booking) => (
              <OpsBookingCard
                key={booking.id}
                booking={booking}
                kind="departure"
              />
            ))}
          </ul>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="inline-flex items-center gap-2">
              <MapPin className="h-5 w-5 text-amber-600" />
              Heutige Rückgaben
            </CardTitle>
            <p className="mt-1 text-sm text-slate-600">
              Vermietungen mit Ende heute (Europe/Berlin)
              {openReturns > 0
                ? ` · ${openReturns} noch ohne Rücknahme`
                : ""}
              .
            </p>
          </div>
          <Badge tone={openReturns > 0 ? "warning" : "neutral"}>
            {todaysReturns.length}
          </Badge>
        </div>

        {todaysReturns.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600">
            Heute keine Rückgaben.
          </p>
        ) : (
          <ul className="space-y-3">
            {todaysReturns.map((booking) => (
              <OpsBookingCard
                key={booking.id}
                booking={booking}
                kind="return"
              />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
