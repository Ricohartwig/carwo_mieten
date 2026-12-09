"use client";

import {
  createBookingAction,
  updateBookingAction,
  type BookingActionState,
} from "@/app/admin/(panel)/bookings/actions";
import { CopyCodeButton } from "@/components/admin/CopyCodeButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { BookingWithVehicle } from "@/lib/admin/data";
import { mietklasseLabel } from "@/lib/mietklassen";
import type { Vehicle } from "@/types/database";
import { Printer, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useActionState, useMemo, useState } from "react";

const initialState: BookingActionState = {};

type Props = {
  vehicles: Pick<Vehicle, "id" | "name" | "internal_number" | "license_plate" | "category">[];
  booking?: BookingWithVehicle;
  suggestedBookingNumber?: string;
  showCreatedSuccess?: boolean;
};

export function BookingForm({
  vehicles,
  booking,
  suggestedBookingNumber,
  showCreatedSuccess = false,
}: Props) {
  const isEdit = Boolean(booking);
  const boundAction = useMemo(
    () => (booking ? updateBookingAction.bind(null, booking.id) : createBookingAction),
    [booking],
  );

  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const [regenerate, setRegenerate] = useState(false);
  const displayedCode = state.accessCode ?? booking?.access_code;
  const existingEmailMissing =
    isEdit && !String(booking?.customer_email ?? "").trim();
  const emailRequired = !isEdit || !existingEmailMissing;

  if (showCreatedSuccess && booking) {
    return (
      <div className="space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-xl font-semibold text-emerald-950">
            Vermietung angelegt
          </h2>
          <p className="mt-1 text-sm text-emerald-900/80">
            Freischaltcode und Zugangsblatt sind bereit. Gib den Code nur an den
            Mieter weiter – er bleibt im Admin im Klartext sichtbar.
          </p>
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
            Jetzt Zugangsblatt drucken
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

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Vermietung
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="customer_name"
            label="Mietername *"
            defaultValue={booking?.customer_name ?? ""}
            required
            disabled={isPending}
            placeholder="Max Mustermann"
          />
          <Input
            name="customer_email"
            type="email"
            label={emailRequired ? "E-Mail-Adresse des Mieters *" : "E-Mail-Adresse des Mieters"}
            defaultValue={booking?.customer_email ?? ""}
            required={emailRequired}
            disabled={isPending}
            placeholder="mieter@example.com"
            hint="Für Reise-Impulse / Mails nötig."
            autoComplete="email"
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
            placeholder="CW-2026-001"
            hint="Muss eindeutig sein (z. B. CW-2026-101)."
          />
          <Input
            name="start_date"
            type="date"
            label="Mietbeginn *"
            defaultValue={booking?.start_date ?? ""}
            required
            disabled={isPending}
          />
          <Input
            name="end_date"
            type="date"
            label="Mietende *"
            defaultValue={booking?.end_date ?? ""}
            required
            disabled={isPending}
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
        <Button type="submit" disabled={isPending || vehicles.length === 0}>
          {isPending
            ? "Speichern…"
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
