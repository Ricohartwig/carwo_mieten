"use client";

import {
  createRentalExtraAction,
  deleteRentalExtraAction,
  updateRentalExtraAction,
  type RentalAdminState,
} from "@/app/admin/(panel)/rental/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  RENTAL_EXTRA_PRICING_TYPES,
  type RentalExtra,
} from "@/types/database";
import { useActionState, useState, useTransition } from "react";

const empty: RentalAdminState = {};

function ExtraCard({ extra }: { extra: RentalExtra }) {
  const bound = updateRentalExtraAction.bind(null, extra.id);
  const [state, formAction, isPending] = useActionState(bound, empty);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
          Extra
        </p>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={extra.is_active}
            className="h-5 w-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
          />
          Aktiv
        </label>
      </div>

      <Input
        name="name"
        label="Name"
        defaultValue={extra.name}
        required
        disabled={isPending || isDeleting}
      />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Beschreibung</span>
        <textarea
          name="description"
          rows={2}
          defaultValue={extra.description ?? ""}
          disabled={isPending || isDeleting}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          name="price"
          type="number"
          min={0}
          step="0.01"
          label="Preis (EUR)"
          defaultValue={extra.price}
          required
          disabled={isPending || isDeleting}
        />
        <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
          <span className="font-medium text-slate-800">Preisart</span>
          <select
            name="pricing_type"
            defaultValue={extra.pricing_type}
            disabled={isPending || isDeleting}
            className="min-h-12 w-full rounded-2xl border border-carwo-border bg-white px-4 text-base focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35"
          >
            {RENTAL_EXTRA_PRICING_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <Input
          name="sort_order"
          type="number"
          label="Sortierung"
          defaultValue={extra.sort_order}
          disabled={isPending || isDeleting}
        />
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
      {deleteError ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {deleteError}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending || isDeleting}>
          {isPending ? "Speichern…" : "Änderungen speichern"}
        </Button>
        <Button
          type="button"
          variant="danger"
          disabled={isPending || isDeleting}
          onClick={() => {
            if (!window.confirm(`„${extra.name}“ wirklich löschen?`)) return;
            setDeleteError(null);
            startDelete(async () => {
              const result = await deleteRentalExtraAction(extra.id);
              if (result.error) setDeleteError(result.error);
            });
          }}
        >
          {isDeleting ? "Löschen…" : "Löschen"}
        </Button>
      </div>
    </form>
  );
}

function CreateExtraForm() {
  const [state, formAction, isPending] = useActionState(
    createRentalExtraAction,
    empty,
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5"
    >
      <h2 className="text-lg font-semibold tracking-tight">Neues Extra</h2>
      <Input name="name" label="Name" required disabled={isPending} />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Beschreibung</span>
        <textarea
          name="description"
          rows={2}
          disabled={isPending}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          name="price"
          type="number"
          min={0}
          step="0.01"
          label="Preis (EUR)"
          defaultValue={0}
          required
          disabled={isPending}
        />
        <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
          <span className="font-medium text-slate-800">Preisart</span>
          <select
            name="pricing_type"
            defaultValue="once"
            disabled={isPending}
            className="min-h-12 w-full rounded-2xl border border-carwo-border bg-white px-4 text-base focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35"
          >
            {RENTAL_EXTRA_PRICING_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <Input
          name="sort_order"
          type="number"
          label="Sortierung"
          defaultValue={0}
          disabled={isPending}
        />
      </div>
      <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
        <input
          type="checkbox"
          name="is_active"
          defaultChecked
          className="h-5 w-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
        />
        Aktiv
      </label>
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
        {isPending ? "Anlegen…" : "Extra anlegen"}
      </Button>
    </form>
  );
}

export function RentalExtrasManager({ extras }: { extras: RentalExtra[] }) {
  return (
    <div className="space-y-6">
      <CreateExtraForm />
      {extras.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-600">
          Noch keine Extras. Lege Zubehör und Zusatzleistungen hier an – Preise
          setzt du selbst (keine Seed-Preise).
        </p>
      ) : (
        <div className="space-y-4">
          {extras.map((extra) => (
            <ExtraCard key={extra.id} extra={extra} />
          ))}
        </div>
      )}
    </div>
  );
}
