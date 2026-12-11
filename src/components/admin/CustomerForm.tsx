"use client";

import {
  createCustomerAction,
  updateCustomerAction,
  type CustomerActionState,
} from "@/app/admin/(panel)/customers/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Customer } from "@/types/database";
import Link from "next/link";
import { useActionState } from "react";

type Props = {
  customer?: Customer | null;
};

const initialState: CustomerActionState = {};

export function CustomerForm({ customer }: Props) {
  const isEdit = Boolean(customer?.id);
  const action = isEdit
    ? updateCustomerAction.bind(null, customer!.id)
    : createCustomerAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div className="space-y-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <p>{state.error}</p>
          {state.duplicateCustomerId ? (
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/admin/customers/${state.duplicateCustomerId}`}
                className="font-semibold underline-offset-4 hover:underline"
              >
                Bestehenden Mieter öffnen
              </Link>
              <label className="inline-flex items-center gap-2 text-red-900">
                <input
                  type="checkbox"
                  name="force_create"
                  value="1"
                  className="h-4 w-4 rounded border-red-300"
                />
                Trotzdem neuen Mieter anlegen
              </label>
            </div>
          ) : null}
        </div>
      ) : null}
      {state.success ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {state.success}
        </p>
      ) : null}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Kontaktdaten
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="name"
            label="Name *"
            defaultValue={customer?.name ?? ""}
            required
            disabled={pending}
            placeholder="Max Mustermann"
            autoComplete="name"
          />
          <Input
            name="company"
            label="Firma"
            defaultValue={customer?.company ?? ""}
            disabled={pending}
            placeholder="optional"
          />
          <Input
            name="email"
            type="email"
            label="E-Mail"
            defaultValue={customer?.email ?? ""}
            disabled={pending}
            placeholder="mieter@example.com"
            autoComplete="email"
          />
          <Input
            name="phone"
            type="tel"
            label="Telefonnummer"
            defaultValue={customer?.phone ?? ""}
            disabled={pending}
            placeholder="+49 …"
            autoComplete="tel"
          />
          <Input
            name="date_of_birth"
            type="date"
            label="Geburtsdatum"
            defaultValue={customer?.date_of_birth ?? ""}
            disabled={pending}
          />
          <Input
            name="drivers_license_number"
            label="Führerschein-Nr."
            defaultValue={customer?.drivers_license_number ?? ""}
            disabled={pending}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Adresse
        </h2>
        <div className="grid gap-4 sm:grid-cols-6">
          <div className="sm:col-span-4">
            <Input
              name="street"
              label="Straße"
              defaultValue={customer?.street ?? ""}
              disabled={pending}
              placeholder="Am Galgenberg"
              autoComplete="address-line1"
            />
          </div>
          <div className="sm:col-span-2">
            <Input
              name="house_number"
              label="Hausnummer"
              defaultValue={customer?.house_number ?? ""}
              disabled={pending}
              placeholder="46"
              autoComplete="address-line2"
            />
          </div>
          <div className="sm:col-span-2">
            <Input
              name="postal_code"
              label="PLZ"
              defaultValue={customer?.postal_code ?? ""}
              disabled={pending}
              placeholder="01257"
              autoComplete="postal-code"
            />
          </div>
          <div className="sm:col-span-3">
            <Input
              name="city"
              label="Ort"
              defaultValue={customer?.city ?? ""}
              disabled={pending}
              placeholder="Dresden"
              autoComplete="address-level2"
            />
          </div>
          <div className="sm:col-span-1">
            <Input
              name="country"
              label="Land"
              defaultValue={customer?.country ?? "DE"}
              disabled={pending}
              placeholder="DE"
              autoComplete="country"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Interne Notizen
        </h2>
        <label className="flex w-full flex-col gap-1.5 text-[15px] text-slate-700">
          <span className="font-medium text-carwo-ink">Notizen</span>
          <textarea
            name="notes"
            rows={4}
            defaultValue={customer?.notes ?? ""}
            disabled={pending}
            className="w-full rounded-2xl border border-carwo-border bg-white px-4 py-3 text-base text-carwo-ink placeholder:text-slate-400 focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35"
            placeholder="Besonderheiten, Präferenzen, Übergabehinweise…"
          />
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Speichern…" : isEdit ? "Änderungen speichern" : "Mieter anlegen"}
        </Button>
        <Link
          href="/admin/customers"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Zurück zur Liste
        </Link>
      </div>
    </form>
  );
}
