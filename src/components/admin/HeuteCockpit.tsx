"use client";

import { CloseDamageButton } from "@/components/admin/CloseDamageButton";
import { Badge } from "@/components/ui/Badge";
import type { HeuteCockpitData } from "@/lib/admin/heute-cockpit";
import { DAMAGE_REPORT_KINDS } from "@/types/database";
import { formatDateDe, formatDateRangeDe, formatEuro } from "@/lib/utils/format";
import {
  AlertTriangle,
  CalendarClock,
  Camera,
  ClipboardSignature,
  MapPin,
  Printer,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";

function kindLabel(kind: string) {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

const SECTIONS = [
  { id: "abfahrten", label: "Abfahrten", icon: CalendarClock },
  { id: "rueckgaben", label: "Rückgaben", icon: MapPin },
  { id: "protokolle", label: "Protokolle", icon: ClipboardSignature },
  { id: "zahlungen", label: "Zahlungen", icon: Wallet },
  { id: "schaeden", label: "Schäden", icon: Camera },
] as const;

type Props = {
  data: HeuteCockpitData;
};

export function HeuteCockpit({ data }: Props) {
  const [flash, setFlash] = useState<string | null>(null);
  const openReturns = data.returns.filter((b) => !b.returned_at).length;

  const counts = useMemo(
    () => ({
      abfahrten: data.departures.length,
      rueckgaben: openReturns,
      protokolle: data.openProtocols.length,
      zahlungen: data.payments.length,
      schaeden: data.damages.length,
    }),
    [data, openReturns],
  );

  return (
    <div className="space-y-5">
      <div className="sticky top-0 z-20 -mx-1 border-b border-slate-200/80 bg-slate-50/95 px-1 py-2 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            const count = counts[section.id];
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 shadow-sm"
              >
                <Icon className="h-4 w-4 text-amber-600" />
                {section.label}
                <Badge tone={count > 0 ? "warning" : "neutral"}>{count}</Badge>
              </a>
            );
          })}
        </div>
      </div>

      {flash ? (
        <p
          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          role="status"
        >
          {flash}
        </p>
      ) : null}

      <section id="abfahrten" className="scroll-mt-24 space-y-3">
        <SectionHeader
          icon={CalendarClock}
          title="Abfahrten"
          count={data.departures.length}
          hint="Start heute · Europe/Berlin"
          action={
            <Link
              href="/admin/print/abfahrten"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800"
            >
              <Printer className="h-3.5 w-3.5" />
              PDF
            </Link>
          }
        />
        {data.departures.length === 0 ? (
          <Empty text="Heute keine Abfahrten." />
        ) : (
          <ul className="space-y-3">
            {data.departures.map((booking) => (
              <BookingOpsCard
                key={booking.id}
                bookingNumber={booking.booking_number}
                customerName={booking.customer_name}
                vehicleName={booking.vehicles?.name}
                meta={[
                  booking.vehicles?.license_plate,
                  booking.start_time ? `${booking.start_time} Uhr` : null,
                ]}
                range={formatDateRangeDe(booking.start_date, booking.end_date)}
                badge="Abfahrt"
                badgeTone="accent"
                primaryHref={`/admin/bookings/${booking.id}`}
                primaryLabel="Öffnen"
                secondaryHref={`/admin/protocols/${booking.id}`}
                secondaryLabel="Protokoll"
              />
            ))}
          </ul>
        )}
      </section>

      <section id="rueckgaben" className="scroll-mt-24 space-y-3">
        <SectionHeader
          icon={MapPin}
          title="Rückgaben"
          count={data.returns.length}
          hint={
            openReturns > 0
              ? `${openReturns} noch ohne Rücknahme`
              : "Ende heute · Europe/Berlin"
          }
        />
        {data.returns.length === 0 ? (
          <Empty text="Heute keine Rückgaben." />
        ) : (
          <ul className="space-y-3">
            {data.returns.map((booking) => {
              const done = Boolean(booking.returned_at);
              return (
                <BookingOpsCard
                  key={booking.id}
                  bookingNumber={booking.booking_number}
                  customerName={booking.customer_name}
                  vehicleName={booking.vehicles?.name}
                  meta={[
                    booking.vehicles?.license_plate,
                    booking.end_time ? `${booking.end_time} Uhr` : null,
                  ]}
                  range={formatDateRangeDe(booking.start_date, booking.end_date)}
                  badge={done ? "Erledigt" : "Rückgabe"}
                  badgeTone={done ? "neutral" : "warning"}
                  primaryHref={`/admin/bookings/${booking.id}`}
                  primaryLabel={done ? "Öffnen" : "Rücknahme"}
                  secondaryHref={`/admin/protocols/${booking.id}`}
                  secondaryLabel="Protokoll"
                />
              );
            })}
          </ul>
        )}
      </section>

      <section id="protokolle" className="scroll-mt-24 space-y-3">
        <SectionHeader
          icon={ClipboardSignature}
          title="Offene Protokolle"
          count={data.openProtocols.length}
          hint="Übergabe/Rückgabe heute noch ohne Unterschrift"
        />
        {data.openProtocols.length === 0 ? (
          <Empty text="Keine offenen Protokolle für heute." />
        ) : (
          <ul className="space-y-3">
            {data.openProtocols.map((item) => (
              <BookingOpsCard
                key={`${item.kind}-${item.booking.id}`}
                bookingNumber={item.booking.booking_number}
                customerName={item.booking.customer_name}
                vehicleName={item.booking.vehicles?.name}
                meta={[item.booking.vehicles?.license_plate]}
                range={
                  item.kind === "handover"
                    ? "Übergabe-Protokoll fehlt"
                    : "Rückgabe-Protokoll fehlt"
                }
                badge={item.kind === "handover" ? "Übergabe" : "Rückgabe"}
                badgeTone="warning"
                primaryHref={`/admin/protocols/${item.booking.id}`}
                primaryLabel="Protokoll öffnen"
                secondaryHref={`/admin/bookings/${item.booking.id}`}
                secondaryLabel="Buchung"
              />
            ))}
          </ul>
        )}
      </section>

      <section id="zahlungen" className="scroll-mt-24 space-y-3">
        <SectionHeader
          icon={Wallet}
          title="Zahlungen"
          count={data.payments.length}
          hint="Fällig oder überfällig bei heutigen Abfahrten/Rückgaben"
        />
        {data.payments.length === 0 ? (
          <Empty text="Keine fälligen Zahlungen für heute." />
        ) : (
          <ul className="space-y-3">
            {data.payments.map((item) => (
              <li
                key={item.booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {item.booking.booking_number}
                    </p>
                    <p className="text-sm text-slate-600">
                      {item.booking.customer_name}
                    </p>
                  </div>
                  <Badge tone="warning">
                    {item.overdue ? "Überfällig" : "Fällig"}
                  </Badge>
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                  {item.open.map((row) => (
                    <li
                      key={row.kind}
                      className="flex items-center justify-between gap-3"
                    >
                      <span>
                        {row.label}
                        {row.dueDate
                          ? ` · fällig ${formatDateDe(row.dueDate)}`
                          : ""}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatEuro(row.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/admin/bookings/${item.booking.id}`}
                  className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-amber-500 px-3 text-sm font-semibold text-slate-900"
                >
                  Buchung öffnen
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="schaeden" className="scroll-mt-24 space-y-3">
        <SectionHeader
          icon={AlertTriangle}
          title="Offene Schäden"
          count={data.damages.length}
          hint="Noch nicht behoben"
        />
        {data.damages.length === 0 ? (
          <Empty text="Keine offenen Schäden." />
        ) : (
          <ul className="space-y-3">
            {data.damages.map((report) => (
              <li
                key={report.id}
                className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.photo_url}
                  alt=""
                  className="h-20 w-20 shrink-0 rounded-xl object-cover"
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
                  <p className="line-clamp-2 text-sm text-slate-700">
                    {report.note}
                  </p>
                  <p className="text-xs text-slate-500">
                    {report.bookings?.booking_number ?? "Buchung"} ·{" "}
                    {report.bookings?.customer_name ?? "–"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <CloseDamageButton
                      reportId={report.id}
                      label="Behoben"
                      onResult={(message) => setFlash(message)}
                    />
                    <Link
                      href="/admin/damage-reports"
                      className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
                    >
                      Chat
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  count,
  hint,
  action,
}: {
  icon: typeof CalendarClock;
  title: string;
  count: number;
  hint: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
          <Icon className="h-5 w-5 text-amber-600" />
          {title}
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">{hint}</p>
      </div>
      <div className="flex items-center gap-2">
        {action}
        <Badge tone={count > 0 ? "warning" : "neutral"}>{count}</Badge>
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-6 text-sm text-slate-600">
      {text}
    </p>
  );
}

function BookingOpsCard({
  bookingNumber,
  customerName,
  vehicleName,
  meta,
  range,
  badge,
  badgeTone,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  bookingNumber: string;
  customerName: string;
  vehicleName?: string | null;
  meta: Array<string | null | undefined>;
  range: string;
  badge: string;
  badgeTone: "accent" | "warning" | "neutral";
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
}) {
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-900">{bookingNumber}</p>
          <p className="text-sm text-slate-600">{customerName}</p>
        </div>
        <Badge tone={badgeTone}>{badge}</Badge>
      </div>
      <p className="mt-2 text-sm font-medium text-slate-900">
        {vehicleName ?? "–"}
      </p>
      <p className="text-xs text-slate-500">
        {meta.filter(Boolean).join(" · ") || "–"}
      </p>
      <p className="mt-1 text-sm text-slate-700">{range}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={primaryHref}
          className="inline-flex min-h-11 items-center rounded-xl bg-amber-500 px-3 text-sm font-semibold text-slate-900"
        >
          {primaryLabel}
        </Link>
        <Link
          href={secondaryHref}
          className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
        >
          {secondaryLabel}
        </Link>
      </div>
    </li>
  );
}
