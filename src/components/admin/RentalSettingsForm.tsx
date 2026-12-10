"use client";

import {
  updateRentalSettingsAction,
  type RentalAdminState,
} from "@/app/admin/(panel)/rental/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  DEFAULT_PAYMENT_REMINDER_BODY,
  DEFAULT_PAYMENT_REMINDER_SUBJECT,
} from "@/lib/admin/payment-reminder";
import { useActionState } from "react";

const empty: RentalAdminState = {};

export function RentalSettingsForm({
  settings,
}: {
  settings: Record<string, string>;
}) {
  const [state, formAction, isPending] = useActionState(
    updateRentalSettingsAction,
    empty,
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="station_name"
          label="Station"
          defaultValue={settings.station_name ?? ""}
          disabled={isPending}
        />
      </div>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-slate-900">
            Mietregeln
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Unter Mindestmietdauer oder Vorlauf nur als Anfrage speichern und
            Kunden auf die Kontakt-Mail verweisen.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="min_rental_days"
            type="number"
            min={1}
            step={1}
            label="Mindest-Miettage"
            defaultValue={settings.min_rental_days ?? "5"}
            required
            disabled={isPending}
            hint="Berechnung: Enddatum − Startdatum (Nächte). CarWo aktuell 5."
          />
          <Input
            name="booking_lead_days"
            type="number"
            min={0}
            step={1}
            label="Buchungsvorlauf (Tage)"
            defaultValue={settings.booking_lead_days ?? "0"}
            required
            disabled={isPending}
            hint="0 = kein Vorlauf. Sonst Start frühestens heute + X Tage."
          />
          <div className="sm:col-span-2">
            <Input
              name="short_rental_contact_email"
              type="email"
              label="Kontakt bei Kurz-/Sofortbuchung"
              defaultValue={
                settings.short_rental_contact_email ?? "miet@carwo.de"
              }
              required
              disabled={isPending}
              hint="Dem Kunden mitteilen, wenn nur Anfrage möglich."
            />
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-slate-900">
            Zahlungsziele & Beträge
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            CarWo-Standard: 300 € Anzahlung 2 Tage nach Unterschrift, Rest 30
            Tage vor Mietbeginn, 2000 € Kaution am Abholtag.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="down_payment_eur"
            type="number"
            min={0}
            step="0.01"
            label="Anzahlung (EUR)"
            defaultValue={settings.down_payment_eur ?? "300"}
            required
            disabled={isPending}
          />
          <Input
            name="down_payment_due_days_after_signature"
            type="number"
            min={0}
            step={1}
            label="Anzahlung fällig nach Unterschrift (Tage)"
            defaultValue={
              settings.down_payment_due_days_after_signature ?? "2"
            }
            required
            disabled={isPending}
          />
          <Input
            name="balance_due_days_before_start"
            type="number"
            min={0}
            step={1}
            label="Restzahlung fällig vor Mietbeginn (Tage)"
            defaultValue={settings.balance_due_days_before_start ?? "30"}
            required
            disabled={isPending}
            hint="Rest = Mietpreis − Anzahlung."
          />
          <Input
            name="deposit_eur"
            type="number"
            min={0}
            step="0.01"
            label="Kaution (EUR)"
            defaultValue={settings.deposit_eur ?? "2000"}
            required
            disabled={isPending}
            hint="Fällig am Abholtag."
          />
          <Input
            name="handover_fee_eur"
            type="number"
            min={0}
            step="0.01"
            label="Übergabepauschale (EUR)"
            defaultValue={settings.handover_fee_eur ?? "160"}
            required
            disabled={isPending}
            hint="Fix je Buchung im öffentlichen Preisrechner und bei Anfragen."
          />
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-slate-900">
            Übergabezeiten
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Fenster und Vorbelegung für neue Buchungen. CarWo-Standard: Abholung
            15–18 Uhr, Rückgabe 10–11 Uhr.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="pickup_window_start"
            type="time"
            label="Abholfenster von"
            defaultValue={settings.pickup_window_start ?? "15:00"}
            required
            disabled={isPending}
          />
          <Input
            name="pickup_window_end"
            type="time"
            label="Abholfenster bis"
            defaultValue={settings.pickup_window_end ?? "18:00"}
            required
            disabled={isPending}
          />
          <Input
            name="return_window_start"
            type="time"
            label="Rückgabefenster von"
            defaultValue={settings.return_window_start ?? "10:00"}
            required
            disabled={isPending}
          />
          <Input
            name="return_window_end"
            type="time"
            label="Rückgabefenster bis"
            defaultValue={settings.return_window_end ?? "11:00"}
            required
            disabled={isPending}
          />
          <Input
            name="default_pickup_time"
            type="time"
            label="Standard-Abholzeit (Formular)"
            defaultValue={settings.default_pickup_time ?? "15:00"}
            required
            disabled={isPending}
            hint="Vorbelegung im Buchungsformular."
          />
          <Input
            name="default_return_time"
            type="time"
            label="Standard-Rückgabezeit (Formular)"
            defaultValue={settings.default_return_time ?? "11:00"}
            required
            disabled={isPending}
            hint="Vorbelegung im Buchungsformular."
          />
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="contact_name"
          label="Kontaktname"
          defaultValue={settings.contact_name ?? ""}
          disabled={isPending}
        />
        <Input
          name="contact_email"
          type="email"
          label="Kontakt-E-Mail"
          defaultValue={settings.contact_email ?? ""}
          disabled={isPending}
        />
      </div>
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Zahlungshinweis</span>
        <textarea
          name="payment_note"
          rows={2}
          defaultValue={settings.payment_note ?? ""}
          disabled={isPending}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-slate-900">
            Zahlungserinnerung (E-Mail)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Einzeiler an Mieter aus der Buchung. Platzhalter:{" "}
            <code className="text-xs">{"{name}"}</code>,{" "}
            <code className="text-xs">{"{kind}"}</code>,{" "}
            <code className="text-xs">{"{amount}"}</code>,{" "}
            <code className="text-xs">{"{due_date}"}</code>,{" "}
            <code className="text-xs">{"{booking_number}"}</code>.
          </p>
        </div>
        <Input
          name="payment_reminder_subject"
          label="Betreff"
          defaultValue={
            settings.payment_reminder_subject ||
            DEFAULT_PAYMENT_REMINDER_SUBJECT
          }
          disabled={isPending}
        />
        <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
          <span className="font-medium text-slate-800">Text</span>
          <textarea
            name="payment_reminder_body"
            rows={3}
            defaultValue={
              settings.payment_reminder_body || DEFAULT_PAYMENT_REMINDER_BODY
            }
            disabled={isPending}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </label>
      </section>

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">
          Embed-Allowlist (Origins)
        </span>
        <textarea
          name="embed_allowed_origins"
          rows={2}
          defaultValue={
            settings.embed_allowed_origins ??
            "https://carwo.de,https://www.carwo.de"
          }
          disabled={isPending}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
        <span className="text-xs text-slate-500">
          Kommagetrennt. Primär: carwo.de / www.carwo.de. Proxy/CSP liest
          zusätzlich Env <code>EMBED_ALLOWED_ORIGINS</code> (CSV).
        </span>
      </label>

      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700">
        <p className="font-medium text-slate-800">Embed-Snippet (carwo.de)</p>
        <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-white p-3 text-xs text-slate-600">{`<div id="carwo-booking"></div>
<script
  src="https://MIETAPP-HOST/embed/carwo-booking.js"
  data-base="https://MIETAPP-HOST"
  data-target="#carwo-booking"
  data-height="920"
  async
></script>`}</pre>
        <p className="mt-2 text-xs text-slate-500">
          Script: <code>/embed/carwo-booking.js</code> · iframe:{" "}
          <code>/buchen?embed=1</code>
        </p>
      </div>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {state.success}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Speichern…" : "Einstellungen speichern"}
      </Button>
    </form>
  );
}
