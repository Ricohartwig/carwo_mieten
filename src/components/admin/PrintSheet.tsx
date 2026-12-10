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
};

export function PrintSheet({ booking, loginUrl, qrDataUrl, appOrigin }: Props) {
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
    <article className="mx-auto max-w-[210mm] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
      <header className="border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-slate-900">
              Car<span className="text-amber-500">Wo</span>
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Dresden · Am Galgenberg 46, 01257 Dresden
            </p>
          </div>
          <div className="text-right text-sm text-slate-600">
            <p className="font-semibold text-slate-900">
              Zugangsblatt · Mietunterlagen
            </p>
            <p>{booking.booking_number}</p>
          </div>
        </div>
      </header>

      <section className="mt-6 space-y-2">
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold text-slate-900">
          Hallo {booking.customer_name},
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-700">
          willkommen bei CarWo Dresden! Mit diesem Blatt loggst du dich in die
          Mieter-App ein. Bis zur Abholung siehst du deine Mietklasse, Videos und
          Kosten – das konkrete Fahrzeug schalten wir am Abholtag frei.
        </p>
        <p className="text-sm text-slate-700">
          Mietzeitraum:{" "}
          <strong>{formatDateRangeDe(booking.start_date, booking.end_date)}</strong>
          {" · "}Übergabe ab {formatDateDe(booking.start_date)}
        </p>
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {revealed ? "Dein Fahrzeug" : "Deine Mietklasse"}
        </h2>
        <div className="mt-2 flex flex-wrap items-start gap-4">
          {hero ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={hero}
              alt={displayName}
              className="h-20 w-28 rounded-lg object-cover"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="font-[family-name:var(--font-syne)] text-xl font-semibold text-slate-900">
              {displayName}
            </p>
            <p className="mt-1 text-sm text-slate-600">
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
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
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
          <p className="mt-3 text-sm text-slate-600">
            In der App findest du schon jetzt Erklärvideos zur Klasse und deine
            Kosten (inkl. Kaution &amp; Übergabepauschale). Kennzeichen, Maße und
            Maßkarte erscheinen am {formatDateDe(booking.start_date)}.
          </p>
        )}
      </section>

      <section className="mt-6 grid gap-5 sm:grid-cols-[1fr_auto]">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-900/70">
            Zugangsdaten
          </h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-amber-900/70">Buchungsnummer</dt>
              <dd className="mt-0.5 text-lg font-bold text-slate-900">
                {booking.booking_number}
              </dd>
            </div>
            <div>
              <dt className="text-amber-900/70">Freischaltcode</dt>
              <dd className="mt-0.5 font-mono text-2xl font-bold tracking-[0.2em] text-slate-900">
                {booking.access_code}
              </dd>
            </div>
            <div>
              <dt className="text-amber-900/70">Login-Link</dt>
              <dd className="mt-0.5 break-all font-medium text-slate-800">
                {loginUrl}
              </dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt={`QR-Code zum Login für ${booking.booking_number}`}
            width={180}
            height={180}
            className="h-[180px] w-[180px]"
          />
          <p className="mt-2 max-w-[12rem] text-xs leading-snug text-slate-600">
            QR scannen → Login mit vorausgefüllter Buchungsnummer
          </p>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <h2 className="font-semibold text-slate-900">App installieren (iPhone)</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm text-slate-700">
            <li>Safari öffnen und zur App-Adresse gehen.</li>
            <li>Teilen-Symbol antippen.</li>
            <li>„Zum Home-Bildschirm“ wählen und hinzufügen.</li>
          </ol>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <h2 className="font-semibold text-slate-900">App installieren (Android)</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm text-slate-700">
            <li>Chrome öffnen und zur App-Adresse gehen.</li>
            <li>Menü (⋮) → „App installieren“ / „Zum Startbildschirm“.</li>
            <li>Bestätigen – die App erscheint wie eine native App.</li>
          </ol>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 p-4">
        <h2 className="font-semibold text-slate-900">Das findest du in der App</h2>
        <ul className="mt-2 grid gap-1 text-sm text-slate-700 sm:grid-cols-2">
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
          <p className="mt-3 text-xs text-slate-500">App-Adresse: {appOrigin}</p>
        ) : null}
      </section>

      <footer className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500">
        <p>
          Bei Fragen: CarWo Dresden · Am Galgenberg 46, 01257 Dresden. Bitte
          bewahre dieses Blatt sicher auf – der Freischaltcode ist persönlich.
        </p>
      </footer>
    </article>
  );
}
