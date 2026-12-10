import { AdminPrintToolbar } from "@/components/admin/AdminPrintToolbar";
import { getBooking } from "@/lib/admin/data";
import {
  HANDOVER_CHECKLIST_SECTIONS,
} from "@/lib/handover/checklist";
import { extraKm } from "@/lib/handover/iban";
import { getOrCreateProtocolForBooking } from "@/lib/handover/data";
import { countNights, formatDateDe, formatDateRangeDe } from "@/lib/utils/format";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Protokoll drucken",
};

export const instant = false;

async function PrintContent({ bookingId }: { bookingId: string }) {
  const [booking, bundle] = await Promise.all([
    getBooking(bookingId),
    getOrCreateProtocolForBooking(bookingId),
  ]);
  if (!booking || !bundle) notFound();
  const { protocol, markers } = bundle;
  const vehicle = booking.vehicles;
  const nights = countNights(booking.start_date, booking.end_date);
  const mehr = extraKm(protocol.return_odometer, protocol.return_km_free_until);

  return (
    <article className="mx-auto max-w-[210mm] space-y-4 bg-white p-4 print:p-0">
      <header className="flex items-center justify-between gap-3 border-b border-slate-900 bg-slate-900 px-3 py-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/carwo-logo-weiss.png" alt="CarWo" className="h-8 w-auto" />
        <p className="text-xs text-white/80">{booking.booking_number}</p>
      </header>

      <section className="text-sm">
        <h1 className="text-lg font-semibold">
          Übergabe-/Rücknahmeprotokoll
        </h1>
        <p>
          {booking.customer_name} · {vehicle?.name ?? "Fahrzeug"}
          {vehicle?.license_plate ? ` · ${vehicle.license_plate}` : ""}
        </p>
        <p>
          {formatDateRangeDe(booking.start_date, booking.end_date)} · {nights}{" "}
          Miettage
        </p>
      </section>

      <section className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded border border-slate-300 p-2">
          <p className="font-semibold">Übergabe</p>
          <p>Prüfer: {protocol.handover_inspector ?? "–"}</p>
          <p>
            km: {protocol.handover_odometer ?? "–"} · frei bis{" "}
            {protocol.handover_km_free_until ?? "–"}
          </p>
          <p>
            Diesel: {protocol.handover_fuel ?? "–"} · Blue:{" "}
            {protocol.handover_blue ?? "–"} · Gasflaschen:{" "}
            {protocol.handover_gas_bottles ?? "–"}
          </p>
          {protocol.handover_signature_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={protocol.handover_signature_url}
              alt="Unterschrift Übergabe"
              className="mt-2 max-h-20 border border-slate-200"
            />
          ) : null}
        </div>
        <div className="rounded border border-slate-300 p-2">
          <p className="font-semibold">Rücknahme</p>
          <p>Prüfer: {protocol.return_inspector ?? "–"}</p>
          <p>
            km: {protocol.return_odometer ?? "–"} · frei bis{" "}
            {protocol.return_km_free_until ?? "–"}
          </p>
          <p>
            Diesel: {protocol.return_fuel ?? "–"} · Blue:{" "}
            {protocol.return_blue ?? "–"} · Gasflaschen:{" "}
            {protocol.return_gas_bottles ?? "–"}
          </p>
          {mehr != null ? <p>Mehr-km: {mehr}</p> : null}
          {protocol.return_signature_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={protocol.return_signature_url}
              alt="Unterschrift Rücknahme"
              className="mt-2 max-h-20 border border-slate-200"
            />
          ) : null}
        </div>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="font-semibold">Checkliste</h2>
        {HANDOVER_CHECKLIST_SECTIONS.map((section) => (
          <div key={section.id}>
            <p className="font-medium">{section.title}</p>
            <ul className="mt-1 space-y-0.5">
              {section.items.map((item) => {
                const row = protocol.checklist[item.key];
                return (
                  <li key={item.key} className="flex justify-between gap-2">
                    <span>{item.label}</span>
                    <span className="tabular-nums text-slate-600">
                      Ü:{row?.handover ?? "–"} / R:{row?.return ?? "–"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="font-semibold">Schadensmarker</h2>
        {markers.length === 0 ? (
          <p>Keine Marker.</p>
        ) : (
          <ul className="space-y-2">
            {markers.map((marker) => (
              <li key={marker.id} className="border border-slate-200 p-2">
                <p className="font-medium">
                  {marker.phase} #{marker.marker_no}
                  {marker.is_readonly ? " · Vorschaden" : ""}
                </p>
                <p>{marker.note || "–"}</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {marker.photos.map((photo) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={photo.id}
                      src={photo.photo_url}
                      alt=""
                      className="h-16 w-16 object-cover"
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="text-sm">
        <h2 className="font-semibold">Kaution</h2>
        <p>
          {protocol.deposit_account_holder ?? "–"} ·{" "}
          {protocol.deposit_iban ?? "–"} ·{" "}
          {protocol.deposit_amount_eur != null
            ? `${protocol.deposit_amount_eur} €`
            : "–"}
        </p>
        <p>
          Status: {protocol.deposit_status}
          {protocol.deposit_refunded_at
            ? ` · ${formatDateDe(protocol.deposit_refunded_at)}`
            : ""}
        </p>
      </section>
    </article>
  );
}

export default async function ProtocolPrintPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  return (
    <div>
      <AdminPrintToolbar
        title="Protokoll drucken"
        backHref={`/admin/protocols/${bookingId}`}
        backLabel="Zurück zum Protokoll"
      />
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <PrintContent bookingId={bookingId} />
      </Suspense>
    </div>
  );
}
