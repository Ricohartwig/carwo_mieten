import { HANDOVER_CHECKLIST_SECTIONS } from "@/lib/handover/checklist";
import { extraKm } from "@/lib/handover/iban";
import {
  countNights,
  formatDateDe,
  formatDateRangeDe,
} from "@/lib/utils/format";
import type { HandoverMarker, HandoverProtocol } from "@/types/handover";

export type ProtocolPrintBooking = {
  booking_number: string;
  customer_name: string;
  start_date: string;
  end_date: string;
  vehicles: {
    name: string;
    license_plate?: string | null;
  } | null;
};

type Props = {
  booking: ProtocolPrintBooking;
  protocol: HandoverProtocol;
  markers: HandoverMarker[];
};

function cell(value: string | number | null | undefined): string {
  if (value == null || value === "") return "–";
  return String(value);
}

function checkMark(value: string | null | undefined): string {
  if (value === "ok") return "✓";
  if (value === "def") return "✗";
  return "·";
}

/**
 * Kompaktes Übergabe-/Rücknahmeprotokoll für genau eine A4-Seite
 * (Admin-Druck + Mieter-Ansicht).
 */
export function ProtocolPrintSheet({ booking, protocol, markers }: Props) {
  const vehicle = booking.vehicles;
  const nights = countNights(booking.start_date, booking.end_date);
  const mehr = extraKm(protocol.return_odometer, protocol.return_km_free_until);
  const checklistItems = HANDOVER_CHECKLIST_SECTIONS.flatMap((section) =>
    section.items.map((item) => ({
      key: item.key,
      label: item.label,
    })),
  );

  return (
    <article className="protocol-a4 mx-auto max-w-[210mm] bg-white text-[10px] leading-tight text-slate-900 print:max-w-none">
      <header className="mb-1.5 flex items-center justify-between gap-2 border-b border-slate-900 bg-slate-900 px-2 py-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/carwo-logo-weiss.png"
          alt="CarWo"
          className="h-7 w-auto"
        />
        <div className="text-right text-white">
          <p className="text-[11px] font-semibold">
            Übergabe-/Rücknahmeprotokoll
          </p>
          <p className="text-[9px] text-white/80">{booking.booking_number}</p>
        </div>
      </header>

      <p className="mb-1.5 text-[11px]">
        <strong>{booking.customer_name}</strong>
        {" · "}
        {vehicle?.name ?? "Fahrzeug"}
        {vehicle?.license_plate ? ` · ${vehicle.license_plate}` : ""}
        {" · "}
        {formatDateRangeDe(booking.start_date, booking.end_date)}
        {` · ${nights} Tage`}
      </p>

      <section className="mb-1.5 grid grid-cols-2 gap-1.5">
        <div className="rounded border border-slate-400 p-1.5">
          <p className="mb-0.5 text-[11px] font-bold uppercase tracking-wide">
            Übergabe
          </p>
          <p>Prüfer: {cell(protocol.handover_inspector)}</p>
          <p>
            km {cell(protocol.handover_odometer)} · frei bis{" "}
            {cell(protocol.handover_km_free_until)}
          </p>
          <p>
            Diesel {cell(protocol.handover_fuel)} · Blue{" "}
            {cell(protocol.handover_blue)} · Gas{" "}
            {cell(protocol.handover_gas_bottles)}
          </p>
          {protocol.handover_signature_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={protocol.handover_signature_url}
              alt="Unterschrift Übergabe"
              className="mt-1 max-h-10 max-w-full border border-slate-200 object-contain"
            />
          ) : (
            <p className="mt-1 text-slate-500">Unterschrift: –</p>
          )}
        </div>
        <div className="rounded border border-slate-400 p-1.5">
          <p className="mb-0.5 text-[11px] font-bold uppercase tracking-wide">
            Rücknahme
          </p>
          <p>Prüfer: {cell(protocol.return_inspector)}</p>
          <p>
            km {cell(protocol.return_odometer)} · frei bis{" "}
            {cell(protocol.return_km_free_until)}
          </p>
          <p>
            Diesel {cell(protocol.return_fuel)} · Blue{" "}
            {cell(protocol.return_blue)} · Gas{" "}
            {cell(protocol.return_gas_bottles)}
          </p>
          {mehr != null ? <p>Mehr-km: {mehr}</p> : null}
          {protocol.return_signature_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={protocol.return_signature_url}
              alt="Unterschrift Rücknahme"
              className="mt-1 max-h-10 max-w-full border border-slate-200 object-contain"
            />
          ) : (
            <p className="mt-1 text-slate-500">Unterschrift: –</p>
          )}
        </div>
      </section>

      <section className="mb-1.5">
        <p className="mb-0.5 text-[11px] font-bold">
          Checkliste{" "}
          <span className="font-normal text-slate-500">(Ü / R)</span>
        </p>
        <div className="grid grid-cols-2 gap-x-2 gap-y-0">
          {checklistItems.map((item) => {
            const row = protocol.checklist[item.key];
            return (
              <div
                key={item.key}
                className="flex items-baseline justify-between gap-1 border-b border-slate-100 py-px"
              >
                <span className="min-w-0 truncate" title={item.label}>
                  {item.label}
                </span>
                <span className="shrink-0 tabular-nums text-slate-700">
                  {checkMark(row?.handover)}/{checkMark(row?.return)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-1.5 grid grid-cols-2 gap-1.5">
        <div className="rounded border border-slate-300 p-1.5">
          <p className="mb-0.5 font-bold">Schäden / Vorschäden</p>
          {markers.length === 0 ? (
            <p>Keine Einträge.</p>
          ) : (
            <ul className="space-y-0.5">
              {markers.map((marker) => (
                <li key={marker.id}>
                  <span className="font-semibold">
                    {marker.phase === "handover" ? "Ü" : "R"}
                    {marker.marker_no}:
                  </span>{" "}
                  {marker.note || "–"}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded border border-slate-300 p-1.5">
          <p className="mb-0.5 font-bold">Kaution</p>
          <p>
            {cell(protocol.deposit_account_holder)} ·{" "}
            {cell(protocol.deposit_iban)}
          </p>
          <p>
            {protocol.deposit_amount_eur != null
              ? `${protocol.deposit_amount_eur} €`
              : "–"}{" "}
            · {protocol.deposit_status}
            {protocol.deposit_refunded_at
              ? ` · ${formatDateDe(protocol.deposit_refunded_at)}`
              : ""}
          </p>
          <p className="mt-1 text-[9px] text-slate-500">
            Freikilometer: 250 km je Buchungstag.
          </p>
        </div>
      </section>
    </article>
  );
}
