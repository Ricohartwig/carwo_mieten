"use client";

import {
  createBookingAction,
  updateBookingAction,
  type BookingActionState,
} from "@/app/admin/(panel)/bookings/actions";
import { CopyCodeButton } from "@/components/admin/CopyCodeButton";
import {
  CustomerPicker,
  type CustomerPickerValue,
} from "@/components/admin/CustomerPicker";
import { PaymentReminderButtons } from "@/components/admin/PaymentReminderButtons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { BookingWithVehicle } from "@/lib/admin/data";
import {
  type PaymentScheduleSettings,
} from "@/lib/admin/booking-payments";
import {
  evaluateRentalRules,
  type RentalBookingRules,
} from "@/lib/admin/rental-rules";
import {
  formatTimeWindow,
  normalizeTimeHHMM,
  type RentalTimeSettings,
} from "@/lib/admin/rental-times";
import { mietklasseLabel } from "@/lib/mietklassen";
import {
  BOOKING_LIFECYCLE_STATUSES,
  RENTAL_EXTRA_PRICING_TYPES,
  type RentalExtra,
  type Vehicle,
} from "@/types/database";
import { formatDateRangeDe, formatEuro } from "@/lib/utils/format";
import { AlertTriangle, Printer, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";

const initialState: BookingActionState = {};

function pricingTypeLabel(value: RentalExtra["pricing_type"]): string {
  return (
    RENTAL_EXTRA_PRICING_TYPES.find((entry) => entry.value === value)?.label ??
    value
  );
}

type Props = {
  vehicles: Pick<Vehicle, "id" | "name" | "internal_number" | "license_plate" | "category">[];
  booking?: BookingWithVehicle;
  suggestedBookingNumber?: string;
  showCreatedSuccess?: boolean;
  /** Aktive Katalog-Extras (+ ggf. bereits gewählte inaktive). */
  extras?: RentalExtra[];
  /** Extra-IDs, die an dieser Buchung hängen. */
  selectedExtraIds?: string[];
  /** Defaults und Fenster aus Katalog → Einstellungen. */
  timeSettings: RentalTimeSettings;
  paymentSettings: PaymentScheduleSettings;
  rentalRules: RentalBookingRules;
  /** Nach Anlegen wegen Mietregeln nur Anfrage */
  showForcedInquiryNotice?: boolean;
  /** Vorausgewählter / verknüpfter Mieter aus dem CMS */
  initialCustomer?: CustomerPickerValue | null;
};

export function BookingForm({
  vehicles,
  booking,
  suggestedBookingNumber,
  showCreatedSuccess = false,
  extras = [],
  selectedExtraIds = [],
  timeSettings,
  paymentSettings,
  rentalRules,
  showForcedInquiryNotice = false,
  initialCustomer = null,
}: Props) {
  const isEdit = Boolean(booking);
  const boundAction = useMemo(
    () => (booking ? updateBookingAction.bind(null, booking.id) : createBookingAction),
    [booking],
  );

  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const [regenerate, setRegenerate] = useState(false);
  const [confirmOverlap, setConfirmOverlap] = useState(false);
  /** Warnung ausblenden, sobald Fahrzeug/Zeitraum lokal geändert wurde */
  const [scheduleDirty, setScheduleDirty] = useState(false);
  const [checkedExtraIds, setCheckedExtraIds] = useState<string[]>(
    () => selectedExtraIds,
  );
  const [startDateValue, setStartDateValue] = useState(
    booking?.start_date ?? "",
  );
  const [endDateValue, setEndDateValue] = useState(booking?.end_date ?? "");
  const [customerName, setCustomerName] = useState(
    booking?.customer_name ?? initialCustomer?.name ?? "",
  );
  const [customerEmail, setCustomerEmail] = useState(
    booking?.customer_email ?? initialCustomer?.email ?? "",
  );
  const [customerPhone, setCustomerPhone] = useState(
    booking?.customer_phone ?? initialCustomer?.phone ?? "",
  );
  const extrasTotal = useMemo(
    () =>
      extras
        .filter((extra) => checkedExtraIds.includes(extra.id))
        .reduce((sum, extra) => sum + Number(extra.price || 0), 0),
    [checkedExtraIds, extras],
  );
  const rulePreview = useMemo(() => {
    if (!startDateValue || !endDateValue || endDateValue < startDateValue) {
      return null;
    }
    return evaluateRentalRules({
      startDate: startDateValue,
      endDate: endDateValue,
      rules: rentalRules,
    });
  }, [endDateValue, rentalRules, startDateValue]);
  const displayedCode = state.accessCode ?? booking?.access_code;
  const existingEmailMissing =
    isEdit && !String(booking?.customer_email ?? "").trim();
  const emailRequired = !isEdit || !existingEmailMissing;
  const hasOverlapWarning =
    Boolean(state.overlapWarning) &&
    (state.overlaps?.length ?? 0) > 0 &&
    !scheduleDirty;

  useEffect(() => {
    if (state.overlapWarning) {
      setScheduleDirty(false);
      setConfirmOverlap(false);
    }
  }, [state.overlapWarning, state.overlaps]);

  function markScheduleChanged() {
    setScheduleDirty(true);
    setConfirmOverlap(false);
  }

  if (showCreatedSuccess && booking) {
    return (
      <div className="space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-xl font-semibold text-emerald-950">
            Vermietung angelegt
          </h2>
          <p className="mt-1 text-sm text-emerald-900/80">
            Freischaltcode und Zugangsblatt sind bereit – zum Ausdrucken mit dem
            Mietvertrag. In der App sieht der Mieter bis zum Abholtag nur die
            Mietklasse; das konkrete Fahrzeug wird dann freigeschaltet.
          </p>
          {showForcedInquiryNotice ? (
            <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              Wegen Mindestmietdauer/Vorlauf als <strong>Anfrage</strong>{" "}
              gespeichert. Bitte dem Kunden mitteilen: Anfrage an{" "}
              <a
                className="font-semibold underline-offset-2 hover:underline"
                href={`mailto:${rentalRules.shortRentalContactEmail}`}
              >
                {rentalRules.shortRentalContactEmail}
              </a>
              .
            </p>
          ) : null}
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Buchungsnummer
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {booking.booking_number}
          </p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Freischaltcode
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <code className="rounded-lg bg-slate-100 px-3 py-2 font-mono text-2xl font-bold tracking-[0.2em] text-slate-900">
              {booking.access_code}
            </code>
            <CopyCodeButton code={booking.access_code} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/admin/print/${booking.id}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
          >
            <Printer className="h-4 w-4" />
            Zugangsblatt jetzt drucken
          </Link>
          <Link
            href={`/admin/bookings/${booking.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
          >
            Weiter bearbeiten
          </Link>
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
          >
            Zur Übersicht
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <input
        type="hidden"
        name="regenerate_code"
        value={regenerate ? "true" : "false"}
      />
      <input
        type="hidden"
        name="confirm_overlap"
        value={confirmOverlap ? "true" : "false"}
      />

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {state.success}
          {state.accessCode ? (
            <span className="mt-2 block font-mono text-base font-bold tracking-wider">
              Neuer Code: {state.accessCode}
            </span>
          ) : null}
        </p>
      ) : null}

      {rulePreview?.requiresInquiry ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-semibold">Nur als Anfrage möglich</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {rulePreview.violations.map((item) => (
              <li key={item.code}>{item.message}</li>
            ))}
          </ul>
          <p className="mt-2">
            {rulePreview.customerNotice ?? (
              <>
                Dem Kunden mitteilen: bitte an{" "}
                <a
                  className="font-semibold underline-offset-2 hover:underline"
                  href={`mailto:${rentalRules.shortRentalContactEmail}`}
                >
                  {rentalRules.shortRentalContactEmail}
                </a>{" "}
                schreiben.
              </>
            )}{" "}
            Status wird beim Speichern auf Anfrage gesetzt.
          </p>
        </div>
      ) : null}

      {hasOverlapWarning ? (
        <div
          role="alert"
          className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
              aria-hidden
            />
            <div>
              <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-amber-950">
                Doppelbuchung möglich
              </h2>
              <p className="mt-1 text-sm text-amber-900/90">
                Für dieses Fahrzeug gibt es bereits{" "}
                {state.overlaps!.length === 1
                  ? "eine überlappende Buchung"
                  : `${state.overlaps!.length} überlappende Buchungen`}{" "}
                (inkl. Uhrzeiten). Same-Day-Wechsel ist ok, wenn die Rückgabe
                vor der nächsten Abholung liegt. Speichern ist möglich, wenn du
                die Überschneidung bewusst bestätigst.
              </p>
            </div>
          </div>
          <ul className="space-y-2 rounded-xl border border-amber-200 bg-white/80 p-3 text-sm text-slate-800">
            {state.overlaps!.map((overlap) => (
              <li
                key={overlap.id}
                className="flex flex-wrap items-baseline justify-between gap-2 border-b border-amber-100 pb-2 last:border-0 last:pb-0"
              >
                <span>
                  <Link
                    href={`/admin/bookings/${overlap.id}`}
                    className="font-semibold text-slate-900 underline-offset-2 hover:underline"
                  >
                    {overlap.booking_number}
                  </Link>
                  <span className="text-slate-600">
                    {" "}
                    · {overlap.customer_name}
                  </span>
                </span>
                <span className="text-slate-600">
                  {formatDateRangeDe(overlap.start_date, overlap.end_date)}
                  {overlap.start_time || overlap.end_time
                    ? ` · ${String(overlap.start_time ?? "–").slice(0, 5)}–${String(overlap.end_time ?? "–").slice(0, 5)}`
                    : null}
                </span>
              </li>
            ))}
          </ul>
          <label className="flex items-start gap-3 rounded-xl border border-amber-300 bg-white px-4 py-3 text-sm text-amber-950">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-slate-300"
              checked={confirmOverlap}
              onChange={(e) => setConfirmOverlap(e.target.checked)}
              disabled={isPending}
            />
            <span>
              <span className="font-semibold">
                Überschneidung bewusst speichern
              </span>
              <span className="mt-1 block text-amber-900/80">
                Ich habe die Doppelbuchung geprüft und möchte trotzdem speichern.
              </span>
            </span>
          </label>
        </div>
      ) : null}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Vermietung
        </h2>
        <CustomerPicker
          initialCustomer={initialCustomer}
          onSelect={(customer) => {
            if (!customer) return;
            setCustomerName(customer.name);
            setCustomerEmail(customer.email ?? "");
            setCustomerPhone(customer.phone ?? "");
          }}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="customer_name"
            label="Mietername *"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            disabled={isPending}
            placeholder="Max Mustermann"
          />
          <Input
            name="customer_email"
            type="email"
            label={emailRequired ? "E-Mail-Adresse des Mieters *" : "E-Mail-Adresse des Mieters"}
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            required={emailRequired}
            disabled={isPending}
            placeholder="mieter@example.com"
            hint="Für Reise-Impulse / Mails nötig."
            autoComplete="email"
          />
          <Input
            name="customer_phone"
            type="tel"
            label="Telefon"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            disabled={isPending}
            placeholder="+49 351 …"
            autoComplete="tel"
            hint="Bei Online-Anfragen Pflichtfeld für den Kunden."
          />
          {existingEmailMissing ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950 sm:col-span-2">
              Keine E-Mail hinterlegt – Speichern ohne Adresse bleibt möglich.
              Für automatische Reise-Impulse und Mails bitte ergänzen.
            </p>
          ) : null}
          <Input
            name="booking_number"
            label="Buchungsnummer *"
            defaultValue={booking?.booking_number ?? suggestedBookingNumber ?? ""}
            required
            disabled={isPending}
            placeholder="2026-0001"
            hint="Fortlaufend im Format JJJJ-0001 (z. B. 2026-0001)."
          />
          <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
            <span className="font-medium text-slate-800">Buchungsstatus *</span>
            <select
              name="booking_status"
              defaultValue={booking?.booking_status ?? "confirmed"}
              required
              disabled={isPending}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              {BOOKING_LIFECYCLE_STATUSES.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {entry.label}
                </option>
              ))}
            </select>
          </label>
          <Input
            name="signed_at"
            type="date"
            label="Unterschrift am"
            defaultValue={booking?.signed_at?.slice(0, 10) ?? ""}
            disabled={isPending}
            hint="Basis für Anzahlungs-Frist. Leer = Anlagedatum."
          />
          <Input
            name="start_date"
            type="date"
            label="Mietbeginn *"
            value={startDateValue}
            required
            disabled={isPending}
            onChange={(e) => {
              setStartDateValue(e.target.value);
              markScheduleChanged();
            }}
          />
          <Input
            name="end_date"
            type="date"
            label="Mietende *"
            value={endDateValue}
            required
            disabled={isPending}
            onChange={(e) => {
              setEndDateValue(e.target.value);
              markScheduleChanged();
            }}
            hint={
              rulePreview && rulePreview.nights > 0
                ? `${rulePreview.nights} Miettage (mind. ${rentalRules.minRentalDays})`
                : undefined
            }
          />
          <Input
            name="start_time"
            type="time"
            label="Abholzeit *"
            defaultValue={normalizeTimeHHMM(
              booking?.start_time,
              timeSettings.defaultPickupTime,
            )}
            required
            disabled={isPending}
            onChange={markScheduleChanged}
            hint={`Üblich ${formatTimeWindow(
              timeSettings.pickupWindowStart,
              timeSettings.pickupWindowEnd,
            )} · änderbar unter Katalog → Einstellungen`}
          />
          <Input
            name="end_time"
            type="time"
            label="Rückgabezeit *"
            defaultValue={normalizeTimeHHMM(
              booking?.end_time,
              timeSettings.defaultReturnTime,
            )}
            required
            disabled={isPending}
            onChange={markScheduleChanged}
            hint={`Üblich ${formatTimeWindow(
              timeSettings.returnWindowStart,
              timeSettings.returnWindowEnd,
            )} · änderbar unter Katalog → Einstellungen`}
          />
          <Input
            name="rental_price"
            type="number"
            step="0.01"
            min="0"
            label="Mietpreis dieser Buchung (€)"
            defaultValue={booking?.rental_price ?? ""}
            disabled={isPending}
            placeholder="z. B. 1200"
            hint="Optional – startet den Cashback-Rechner beim Mieter mit dem echten Mietpreis."
          />
          <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700 sm:col-span-2">
            <span className="font-medium text-slate-800">Fahrzeug *</span>
            <select
              name="vehicle_id"
              defaultValue={booking?.vehicle_id ?? ""}
              required
              disabled={isPending || vehicles.length === 0}
              onChange={markScheduleChanged}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              <option value="" disabled>
                {vehicles.length === 0
                  ? "Keine Fahrzeuge vorhanden"
                  : "Fahrzeug wählen…"}
              </option>
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {[
                    vehicle.internal_number,
                    vehicle.name,
                    mietklasseLabel(vehicle.category),
                    vehicle.license_plate,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
            Zahlungen
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Anzahlung {formatEuro(paymentSettings.downPaymentEur)} (
            {paymentSettings.downPaymentDueDaysAfterSignature} Tage nach
            Unterschrift) · Rest {paymentSettings.balanceDueDaysBeforeStart}{" "}
            Tage vor Start · Kaution {formatEuro(paymentSettings.depositEur)} am
            Abholtag. Beträge unter Katalog → Einstellungen.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              {
                name: "down_payment_paid",
                label: "Anzahlung bezahlt",
                amount: paymentSettings.downPaymentEur,
                defaultChecked: Boolean(booking?.down_payment_paid_at),
              },
              {
                name: "balance_paid",
                label: "Restzahlung bezahlt",
                amount:
                  booking?.rental_price != null
                    ? Math.max(
                        0,
                        Number(booking.rental_price) -
                          paymentSettings.downPaymentEur,
                      )
                    : null,
                defaultChecked: Boolean(booking?.balance_paid_at),
              },
              {
                name: "deposit_paid",
                label: "Kaution bezahlt",
                amount: paymentSettings.depositEur,
                defaultChecked: Boolean(booking?.deposit_paid_at),
              },
            ] as const
          ).map((item) => (
            <label
              key={item.name}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
            >
              <input
                type="checkbox"
                name={item.name}
                value="true"
                defaultChecked={item.defaultChecked}
                disabled={isPending}
                className="mt-1 h-4 w-4 rounded border-slate-300"
              />
              <span>
                <span className="font-semibold">{item.label}</span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  {item.amount == null
                    ? "Betrag nach Mietpreis"
                    : formatEuro(item.amount)}
                </span>
              </span>
            </label>
          ))}
        </div>
        {booking ? (
          <PaymentReminderButtons
            booking={booking}
            paymentSettings={paymentSettings}
          />
        ) : null}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
              Zusatzleistungen
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Preise werden zum Speichern als Snapshot an die Buchung gehängt.
              Extras pflegen unter Katalog → Extras.
            </p>
          </div>
          {extras.length > 0 ? (
            <p className="text-sm font-semibold text-slate-900">
              Extras gesamt: {formatEuro(extrasTotal)}
            </p>
          ) : null}
        </div>
        {extras.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Noch keine aktiven Extras. Lege welche unter{" "}
            <Link
              href="/admin/rental/extras"
              className="font-semibold text-slate-900 underline-offset-2 hover:underline"
            >
              Katalog → Extras
            </Link>{" "}
            an.
          </p>
        ) : (
          <ul className="space-y-2">
            {extras.map((extra) => {
              const checked = checkedExtraIds.includes(extra.id);
              return (
                <li key={extra.id}>
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
                      checked
                        ? "border-amber-300 bg-amber-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="extra_ids"
                      value={extra.id}
                      checked={checked}
                      disabled={isPending}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? [...checkedExtraIds, extra.id]
                          : checkedExtraIds.filter((id) => id !== extra.id);
                        setCheckedExtraIds(next);
                      }}
                      className="mt-1 h-4 w-4 rounded border-slate-300"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {extra.name}
                          {!extra.is_active ? (
                            <span className="ml-2 text-xs font-medium text-slate-500">
                              (inaktiv)
                            </span>
                          ) : null}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {formatEuro(extra.price)}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {pricingTypeLabel(extra.pricing_type)}
                        {extra.description
                          ? ` · ${extra.description}`
                          : null}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
            Interne Notiz
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Nur für Mitarbeiter im Admin. Mieter sehen diese Notiz nie – weder in
            der App noch auf dem Zugangsblatt.
          </p>
        </div>
        <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
          <span className="sr-only">Interne Notiz</span>
          <textarea
            name="admin_notes"
            defaultValue={booking?.admin_notes ?? ""}
            disabled={isPending}
            rows={5}
            className="w-full rounded-xl border border-amber-200 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            placeholder="Übergabehinweise, Sonderwünsche, interne Absprachen…"
          />
          <span className="text-xs text-slate-500">
            Leer speichern entfernt die Notiz.
          </span>
        </label>
      </section>

      {isEdit && displayedCode ? (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
            Freischaltcode
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <code className="rounded-lg bg-slate-100 px-3 py-2 font-mono text-xl font-bold tracking-[0.18em] text-slate-900">
              {displayedCode}
            </code>
            <CopyCodeButton code={displayedCode} />
          </div>
          <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-slate-300"
              checked={regenerate}
              onChange={(e) => setRegenerate(e.target.checked)}
              disabled={isPending}
            />
            <span>
              <span className="font-semibold">Neuen Code generieren</span>
              <span className="mt-1 block text-amber-900/80">
                Achtung: Der bisherige Code wird ungültig. Das Zugangsblatt muss
                neu gedruckt und dem Mieter ausgehändigt werden.
              </span>
            </span>
          </label>
        </section>
      ) : (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Beim Anlegen wird automatisch ein 6-stelliger Freischaltcode erzeugt
          (ohne verwechselbare Zeichen 0/O/1/I/L).
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          disabled={
            isPending ||
            vehicles.length === 0 ||
            (hasOverlapWarning && !confirmOverlap)
          }
        >
          {isPending
            ? "Speichern…"
            : hasOverlapWarning
              ? isEdit
                ? "Trotzdem speichern"
                : "Trotzdem anlegen"
              : isEdit
                ? regenerate
                  ? (
                      <>
                        <RefreshCw className="h-4 w-4" />
                        Speichern & neuen Code erzeugen
                      </>
                    )
                  : "Änderungen speichern"
                : "Vermietung anlegen"}
        </Button>
        {isEdit ? (
          <Link
            href={`/admin/print/${booking!.id}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
          >
            <Printer className="h-4 w-4" />
            Zugangsblatt
          </Link>
        ) : null}
        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
        >
          Abbrechen
        </Link>
      </div>
    </form>
  );
}
