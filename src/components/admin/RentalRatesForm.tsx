"use client";

import {
  updateCategoryRatesAction,
  type RentalAdminState,
} from "@/app/admin/(panel)/rental/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { mietklasseLabel, VEHICLE_CATEGORIES } from "@/lib/mietklassen";
import type { RentalCategoryRate } from "@/types/database";
import { useActionState, useMemo } from "react";

const empty: RentalAdminState = {};

export function RentalRatesForm({ rates }: { rates: RentalCategoryRate[] }) {
  const [state, formAction, isPending] = useActionState(
    updateCategoryRatesAction,
    empty,
  );

  const byCategory = useMemo(() => {
    const map = new Map(rates.map((row) => [row.category, row.daily_rate]));
    return VEHICLE_CATEGORIES.map((category) => ({
      category,
      daily_rate: map.get(category) ?? null,
    }));
  }, [rates]);

  return (
    <form action={formAction} className="space-y-4">
      <p className="text-sm text-slate-600">
        Tagessätze je Mietklasse. Leer lassen = noch kein öffentlicher Preis.
        Es werden keine Beispielpreise vorgegeben.
      </p>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Mietklasse</th>
              <th className="px-4 py-3 font-semibold">Tagessatz (EUR)</th>
            </tr>
          </thead>
          <tbody>
            {byCategory.map((row) => (
              <tr key={row.category} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">
                  {mietklasseLabel(row.category)}
                  <input type="hidden" name="category" value={row.category} />
                </td>
                <td className="px-4 py-3">
                  <Input
                    name="daily_rate"
                    type="number"
                    min={0}
                    step="0.01"
                    defaultValue={row.daily_rate ?? ""}
                    placeholder="—"
                    disabled={isPending}
                    className="max-w-[12rem]"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
        {isPending ? "Speichern…" : "Tagessätze speichern"}
      </Button>
    </form>
  );
}
