"use client";

import {
  updateRentalSettingsAction,
  type RentalAdminState,
} from "@/app/admin/(panel)/rental/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

const empty: RentalAdminState = {};

const SECTIONS = [
  { id: "station", label: "Station & Kontakt" },
  { id: "regeln", label: "Mietregeln" },
  { id: "zahlung", label: "Zahlungen" },
  { id: "zeiten", label: "Übergabezeiten" },
  { id: "embed", label: "Embed" },
] as const;

export function RentalSettingsForm({
  settings,
}: {
  settings: Record<string, string>;
}) {
  const [state, formAction, isPending] = useActionState(
    updateRentalSettingsAction,
    empty,
  );
  const [active, setActive] = useState<(typeof SECTIONS)[number]["id"]>("station");

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (SECTIONS.some((s) => s.id === hash)) {
      setActive(hash as (typeof SECTIONS)[number]["id"]);
    }
  }, []);

  function goTo(id: (typeof SECTIONS)[number]["id"]) {
    setActive(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.history.replaceState(null, "", `#${id}`);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
        Texte und E-Mail-Vorlagen liegen unter{" "}
        <Link
          href="/admin/rental/textvorlagen"
          className="font-semibold underline-offset-2 hover:underline"
        >
          Textvorlagen
        </Link>
        .
      </div>

      <div className="sticky top-2 z-10 -mx-1 flex gap-2 overflow-x-auto bg-[color:var(--background,#f8fafc)]/95 px-1 py-2 backdrop-blur">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => goTo(section.id)}
            className={[
              "inline-flex min-h-10 shrink-0 items-center rounded-xl border px-3 text-sm font-semibold",
              active === section.id
                ? "border-amber-500 bg-amber-50 text-slate-900"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            ].join(" ")}
          >
            {section.label}
          </button>
        ))}
      </div>

      <form action={formAction} className="space-y-5">
        <section
          id="station"
          className="scroll-mt-20 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
              Station & Kontakt
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Name der Station und Ansprechpartner für Kunden.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="station_name"
              label="Station"
              defaultValue={settings.station_name ?? ""}
              disabled={isPending}
            />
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
            <Input
              name="short_rental_contact_email"
              type="email"
              label="Kontakt bei Kurz-/Sofortbuchung"
              defaultValue={
                settings.short_rental_contact_email ?? "miet@carwo.de"
              }
              required
              disabled={isPending}
              hint="Für Anfragen unter Mindestmietdauer/Vorlauf."
            />
          </div>
        </section>

        <section
          id="regeln"
          className="scroll-mt-20 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
              Mietregeln
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Unter Mindestmietdauer oder Vorlauf nur als Anfrage speichern.
              Hinweistext unter Textvorlagen.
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
              hint="Berechnung: Enddatum − Startdatum (Nächte)."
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
          </div>
        </section>

        <section
          id="zahlung"
          className="scroll-mt-20 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
              Zahlungen
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Beträge und Fristen. Zahlungshinweis & Erinnerungsmail unter
              Textvorlagen.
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
              hint="Fix je Buchung im öffentlichen Preisrechner."
            />
          </div>
        </section>

        <section
          id="zeiten"
          className="scroll-mt-20 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
              Übergabezeiten
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Fenster und Vorbelegung für neue Buchungen.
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
            />
            <Input
              name="default_return_time"
              type="time"
              label="Standard-Rückgabezeit (Formular)"
              defaultValue={settings.default_return_time ?? "11:00"}
              required
              disabled={isPending}
            />
          </div>
        </section>

        <section
          id="embed"
          className="scroll-mt-20 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
              Embed (carwo.de)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Erlaubte Origins und Snippet für die Website.
            </p>
          </div>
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
              Kommagetrennt. Zusätzlich Env <code>EMBED_ALLOWED_ORIGINS</code>.
            </span>
          </label>
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <p className="font-medium text-slate-800">Embed-Snippet</p>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-white p-3 text-xs text-slate-600">{`<div id="carwo-booking"></div>
<script
  src="https://MIETAPP-HOST/embed/carwo-booking.js"
  data-base="https://MIETAPP-HOST"
  data-target="#carwo-booking"
  data-height="920"
  async
></script>`}</pre>
          </div>
        </section>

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

        <div className="sticky bottom-3 z-10 flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Speichern…" : "Einstellungen speichern"}
          </Button>
        </div>
      </form>
    </div>
  );
}
