import type { BookingWithVehicle } from "@/lib/admin/data";
import { mietklasseLabel } from "@/lib/mietklassen";
import {
  categoryDisplayName,
  categoryHeroImage,
  isVehicleRevealedToRenter,
} from "@/lib/renter/vehicle-reveal";
import { formatCm, formatDateDe, formatDateRangeDe } from "@/lib/utils/format";

type Props = {
  booking: BookingWithVehicle;
  loginUrl: string;
  qrDataUrl: string;
  appOrigin: string;
  introText?: string;
};

/** Kunden-Zugangsblatt: eine A4-Seite, Logo statt Text. */
export function PrintSheet({
  booking,
  loginUrl,
  qrDataUrl,
  appOrigin,
  introText,
}: Props) {
  const vehicle = booking.vehicles;
  const category = vehicle?.category ?? "";
  const revealed = isVehicleRevealedToRenter(booking.start_date);
  const displayName = revealed
    ? (vehicle?.name ?? "Fahrzeug")
    : category
      ? categoryDisplayName(category)
      : "Deine Mietklasse";
  const hero = !revealed && category ? categoryHeroImage(category) : null;

  return (
    <article className="mx-auto max-w-[210mm] bg-white p-3 shadow-sm print:max-w-none print:p-0 print:shadow-none">
      <header className="flex items-center justify-between gap-3 border-b border-slate-900 bg-slate-900 px-3 py-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/carwo-logo-weiss.png"
          alt="CarWo"
          className="h-8 w-auto print:h-7"
        />
        <div className="text-right text-xs text-white/85">
          <p className="font-semibold text-white">Zugangsblatt</p>
          <p className="tabular-nums">{booking.booking_number}</p>
        </div>
      </header>

      <section className="mt-3 space-y-1">
        <h1 className="font-[family-name:var(--font-syne)] text-lg font-semibold leading-tight text-slate-900">
          Hallo {booking.customer_name},
        </h1>
        <p className="text-xs leading-snug text-slate-700">
          {introText?.trim() ||
            "willkommen bei CarWo Dresden. Mit diesem Blatt loggst du dich in die Mieter-App ein. Bis zur Abholung: Mietklasse, Videos und Kosten – das konkrete Fahrzeug am Abholtag."}
        </p>
        <p className="text-xs text-slate-700">
          Mietzeitraum:{" "}
          <strong>
            {formatDateRangeDe(booking.start_date, booking.end_date)}
          </strong>
          {" · "}Übergabe ab {formatDateDe(booking.start_date)}
        </p>
        <p className="text-[11px] text-slate-500">
          Dresden · Am Galgenberg 46, 01257 Dresden
        </p>
      </section>

      <section className="mt-3 border border-slate-300 px-2.5 py-2">
        <h2 className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          {revealed ? "Dein Fahrzeug" : "Deine Mietklasse"}
        </h2>
        <div className="mt-1 flex flex-wrap items-start gap-3">
          {hero ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={hero}
              alt={displayName}
              className="h-14 w-20 object-cover"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="font-[family-name:var(--font-syne)] text-base font-semibold leading-tight text-slate-900">
              {displayName}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {revealed
                ? [
                    category ? mietklasseLabel(category) : null,
                    vehicle?.internal_number,
                    vehicle?.license_plate,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "–"
                : [
                    category ? mietklasseLabel(category) : null,
                    "Konkretes Fahrzeug am Abholtag",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
            </p>
          </div>
        </div>
        {revealed ? (
          <dl className="mt-2 grid grid-cols-4 gap-2 text-xs">
            <div>
              <dt className="text-slate-500">Länge</dt>
              <dd className="font-semibold text-slate-900">
                {formatCm(vehicle?.length_cm)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Breite</dt>
              <dd className="font-semibold text-slate-900">
                {formatCm(vehicle?.width_cm)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Höhe</dt>
              <dd className="font-semibold text-slate-900">
                {formatCm(vehicle?.height_cm)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Schlafplätze</dt>
              <dd className="font-semibold text-slate-900">
                {vehicle?.sleeping_places ?? "–"}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-1.5 text-xs text-slate-600">
            Videos und Kosten schon jetzt in der App. Kennzeichen, Maße und
            Maßkarte erscheinen am {formatDateDe(booking.start_date)}.
          </p>
        )}
      </section>

      <section className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto] print:grid-cols-[1fr_auto]">
        <div className="border border-amber-300 bg-amber-50 px-2.5 py-2">
          <h2 className="text-[10px] font-semibold uppercase tracking-wide text-amber-900/70">
            Zugangsdaten
          </h2>
          <dl className="mt-1.5 space-y-1.5 text-xs">
            <div>
              <dt className="text-amber-900/70">Buchungsnummer</dt>
              <dd className="font-bold text-slate-900">
                {booking.booking_number}
              </dd>
            </div>
            <div>
              <dt className="text-amber-900/70">Freischaltcode</dt>
              <dd className="font-mono text-xl font-bold tracking-[0.18em] text-slate-900">
                {booking.access_code}
              </dd>
            </div>
            <div>
              <dt className="text-amber-900/70">Login-Link</dt>
              <dd className="break-all font-medium text-slate-800">
                {loginUrl}
              </dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-col items-center justify-center border border-slate-300 bg-white px-2 py-2 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt={`QR-Code zum Login für ${booking.booking_number}`}
            width={128}
            height={128}
            className="h-32 w-32"
          />
          <p className="mt-1 max-w-[9rem] text-[10px] leading-snug text-slate-600">
            QR scannen → Login mit Buchungsnummer
          </p>
        </div>
      </section>

      <section className="mt-3 grid gap-2 sm:grid-cols-2 print:grid-cols-2">
        <div className="border border-slate-300 px-2.5 py-2">
          <h2 className="text-xs font-semibold text-slate-900">
            App installieren (iPhone)
          </h2>
          <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-[11px] leading-snug text-slate-700">
            <li>Safari öffnen und zur App-Adresse gehen.</li>
            <li>Teilen-Symbol antippen.</li>
            <li>„Zum Home-Bildschirm“ wählen und hinzufügen.</li>
          </ol>
        </div>
        <div className="border border-slate-300 px-2.5 py-2">
          <h2 className="text-xs font-semibold text-slate-900">
            App installieren (Android)
          </h2>
          <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-[11px] leading-snug text-slate-700">
            <li>Chrome öffnen und zur App-Adresse gehen.</li>
            <li>Menü (⋮) → „App installieren“ / „Zum Startbildschirm“.</li>
            <li>Bestätigen – die App erscheint wie eine native App.</li>
          </ol>
        </div>
      </section>

      <section className="mt-3 border border-slate-300 px-2.5 py-2">
        <h2 className="text-xs font-semibold text-slate-900">
          Das findest du in der App
        </h2>
        <ul className="mt-1 grid gap-0.5 text-[11px] text-slate-700 sm:grid-cols-2 print:grid-cols-2">
          <li>• Erklärvideos zur Mietklasse</li>
          <li>• Kosten, Kaution &amp; Extras</li>
          <li>• Tipps &amp; Service / Notruf</li>
          <li>
            •{" "}
            {revealed
              ? "Technikdaten, Grundrisse & Maßkarte"
              : "Ab Abholtag: Kennzeichen, Maße & Maßkarte"}
          </li>
        </ul>
        {appOrigin ? (
          <p className="mt-1.5 text-[10px] text-slate-500">
            App-Adresse: {appOrigin}
          </p>
        ) : null}
      </section>

      <footer className="mt-3 border-t border-slate-300 pt-2 text-[10px] leading-snug text-slate-500">
        <p>
          Bei Fragen: CarWo Dresden · Am Galgenberg 46, 01257 Dresden. Bitte
          bewahre dieses Blatt sicher auf – der Freischaltcode ist persönlich.
        </p>
      </footer>
    </article>
  );
}
