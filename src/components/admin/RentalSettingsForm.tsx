"use client";

import {
  updateRentalSettingsAction,
  type RentalAdminState,
} from "@/app/admin/(panel)/rental/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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
        <Input
          name="deposit_eur"
          type="number"
          min={0}
          step="0.01"
          label="Kaution (EUR)"
          defaultValue={settings.deposit_eur ?? ""}
          placeholder="leer = nicht gesetzt"
          hint="Kein vorgegebener Betrag – selbst pflegen."
          disabled={isPending}
        />
        <Input
          name="default_pickup_time"
          label="Standard-Abholzeit"
          defaultValue={settings.default_pickup_time ?? "15:00"}
          placeholder="15:00"
          disabled={isPending}
        />
        <Input
          name="default_return_time"
          label="Standard-Rückgabezeit"
          defaultValue={settings.default_return_time ?? "11:00"}
          placeholder="11:00"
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
