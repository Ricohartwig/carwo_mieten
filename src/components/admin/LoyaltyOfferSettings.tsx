"use client";

import {
  createLoyaltyOfferAction,
  updateLoyaltyOfferAction,
  type LoyaltyAdminState,
} from "@/app/admin/(panel)/loyalty/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { LoyaltyOffer } from "@/types/database";
import { useActionState } from "react";

const empty: LoyaltyAdminState = {};

function OfferCard({ offer }: { offer: LoyaltyOffer }) {
  const bound = updateLoyaltyOfferAction.bind(null, offer.id);
  const [state, formAction, isPending] = useActionState(bound, empty);

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
          {offer.label}
        </p>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={offer.is_active}
            className="h-5 w-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
          />
          Aktiv
        </label>
      </div>

      <Input name="label" label="Internes Label" defaultValue={offer.label} required disabled={isPending} />
      <Input name="title" label="Titel (Mieter)" defaultValue={offer.title} required disabled={isPending} />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Nachricht</span>
        <textarea
          name="message"
          rows={3}
          required
          defaultValue={offer.message}
          disabled={isPending}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>
      <Input
        name="bonus_description"
        label="Bonus-Beschreibung"
        defaultValue={offer.bonus_description}
        required
        disabled={isPending}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="hours_before_return"
          type="number"
          min={1}
          max={720}
          label="Stunden vor Rückgabe"
          defaultValue={offer.hours_before_return}
          required
          disabled={isPending}
          hint="Standard 48 – Europe/Berlin bezogen auf Mietende."
        />
        <Input
          name="sort_order"
          type="number"
          label="Sortierung"
          defaultValue={offer.sort_order}
          disabled={isPending}
        />
      </div>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {state.success}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Speichern…" : "Änderungen speichern"}
      </Button>
    </form>
  );
}

function CreateOfferForm() {
  const [state, formAction, isPending] = useActionState(
    createLoyaltyOfferAction,
    empty,
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5"
    >
      <h2 className="text-lg font-semibold tracking-tight">Neues Angebot</h2>
      <Input name="label" label="Internes Label" required disabled={isPending} />
      <Input name="title" label="Titel" required disabled={isPending} />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Nachricht</span>
        <textarea
          name="message"
          rows={3}
          required
          disabled={isPending}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>
      <Input
        name="bonus_description"
        label="Bonus-Beschreibung"
        required
        disabled={isPending}
      />
      <Input
        name="hours_before_return"
        type="number"
        min={1}
        max={720}
        label="Stunden vor Rückgabe"
        defaultValue={48}
        disabled={isPending}
      />
      <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
        <input
          type="checkbox"
          name="is_active"
          defaultChecked
          className="h-5 w-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
        />
        Sofort aktiv
      </label>
      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {state.success}
        </p>
      ) : null}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Anlegen…" : "Angebot anlegen"}
      </Button>
    </form>
  );
}

export function LoyaltyOfferSettings({ offers }: { offers: LoyaltyOffer[] }) {
  return (
    <div className="space-y-6">
      {offers.map((offer) => (
        <OfferCard key={offer.id} offer={offer} />
      ))}
      <CreateOfferForm />
    </div>
  );
}
