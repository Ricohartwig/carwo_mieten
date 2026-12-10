"use client";

import {
  ensureSeasonYearAction,
  updateSeasonRatesAction,
  updateSeasonWindowsAction,
  type RentalAdminState,
} from "@/app/admin/(panel)/rental/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  defaultSeasonWindowsForYear,
  RENTAL_SEASON_KEYS,
  RENTAL_SEASON_LABELS,
  RENTAL_SEASON_SHORT_LABELS,
  type RentalSeasonKey,
} from "@/lib/admin/rental-seasons";
import { mietklasseLabel, VEHICLE_CATEGORIES } from "@/lib/mietklassen";
import type { RentalSeasonRate, RentalSeasonWindow } from "@/types/database";
import Link from "next/link";
import { useActionState, useMemo, useState } from "react";

const empty: RentalAdminState = {};

type Props = {
  year: number;
  years: number[];
  windows: RentalSeasonWindow[];
  rates: RentalSeasonRate[];
};

export function RentalSeasonRatesForm({
  year,
  years,
  windows,
  rates,
}: Props) {
  const [windowsState, windowsAction, windowsPending] = useActionState(
    updateSeasonWindowsAction,
    empty,
  );
  const [ratesState, ratesAction, ratesPending] = useActionState(
    updateSeasonRatesAction,
    empty,
  );
  const [newYear, setNewYear] = useState(String(year + 1));

  const windowRows = useMemo(() => {
    const map = new Map(windows.map((row) => [row.season_key, row]));
    const defaults = defaultSeasonWindowsForYear(year);
    return RENTAL_SEASON_KEYS.map((season_key, index) => {
      const existing = map.get(season_key);
      const fallback = defaults[index]!;
      return {
        season_key,
        start_date: existing?.start_date ?? fallback.start_date,
        end_date: existing?.end_date ?? fallback.end_date,
      };
    });
  }, [windows, year]);

  const rateGrid = useMemo(() => {
    const map = new Map<string, number | null>();
    for (const row of rates) {
      map.set(`${row.category}:${row.season_key}`, row.daily_rate);
    }
    return VEHICLE_CATEGORIES.map((category) => ({
      category,
      cells: RENTAL_SEASON_KEYS.map((season_key) => ({
        season_key,
        daily_rate: map.get(`${category}:${season_key}`) ?? null,
      })),
    }));
  }, [rates]);

  const yearOptions = useMemo(() => {
    const set = new Set(years);
    set.add(year);
    return [...set].sort((a, b) => a - b);
  }, [years, year]);

  const isPending = windowsPending || ratesPending;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
            Jahr
          </p>
          <div className="flex flex-wrap gap-2">
            {yearOptions.map((y) => (
              <Link
                key={y}
                href={`/admin/rental/rates?year=${y}`}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  y === year
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                {y}
              </Link>
            ))}
          </div>
        </div>
        <form action={ensureSeasonYearAction} className="flex items-end gap-2">
          <div>
            <label
              htmlFor="new-season-year"
              className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500"
            >
              Jahr anlegen
            </label>
            <Input
              id="new-season-year"
              name="year"
              type="number"
              min={2000}
              max={2100}
              value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
              className="w-28"
              disabled={isPending}
            />
          </div>
          <Button type="submit" variant="secondary" disabled={isPending}>
            Anlegen
          </Button>
        </form>
      </div>

      <form action={windowsAction} className="space-y-4">
        <input type="hidden" name="year" value={year} />
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold tracking-tight">
            Saisonfenster {year}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ablauf: Sparsaison → Vorsaison → Hauptsaison → Nachsaison →
            Sparsaison. Daten gelten für alle Mietklassen.
          </p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Saison</th>
                <th className="px-4 py-3 font-semibold">Von</th>
                <th className="px-4 py-3 font-semibold">Bis</th>
              </tr>
            </thead>
            <tbody>
              {windowRows.map((row) => (
                <tr key={row.season_key} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {RENTAL_SEASON_LABELS[row.season_key as RentalSeasonKey]}
                    {row.season_key === "sparsaison_1" ? " (Frühjahr)" : null}
                    {row.season_key === "sparsaison_2" ? " (Winter)" : null}
                    <input
                      type="hidden"
                      name="season_key"
                      value={row.season_key}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Input
                      name="start_date"
                      type="date"
                      defaultValue={row.start_date}
                      disabled={isPending}
                      required
                      className="max-w-[11rem]"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Input
                      name="end_date"
                      type="date"
                      defaultValue={row.end_date}
                      disabled={isPending}
                      required
                      className="max-w-[11rem]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {windowsState.error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {windowsState.error}
          </p>
        ) : null}
        {windowsState.success ? (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {windowsState.success}
          </p>
        ) : null}
        <Button type="submit" disabled={isPending}>
          {windowsPending ? "Speichern…" : "Saisonfenster speichern"}
        </Button>
      </form>

      <form action={ratesAction} className="space-y-4">
        <input type="hidden" name="year" value={year} />
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold tracking-tight">
            Tagessätze {year}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            EUR pro Tag und Mietklasse. Leer = noch kein Preis für diese Saison.
          </p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="sticky left-0 bg-slate-50 px-4 py-3 font-semibold">
                  Mietklasse
                </th>
                {RENTAL_SEASON_KEYS.map((key) => (
                  <th key={key} className="px-3 py-3 font-semibold">
                    {RENTAL_SEASON_SHORT_LABELS[key]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rateGrid.map((row) => (
                <tr key={row.category} className="border-t border-slate-100">
                  <td className="sticky left-0 bg-white px-4 py-2 font-medium text-slate-800">
                    {mietklasseLabel(row.category)}
                  </td>
                  {row.cells.map((cell) => (
                    <td key={cell.season_key} className="px-2 py-2">
                      <input type="hidden" name="category" value={row.category} />
                      <input
                        type="hidden"
                        name="season_key"
                        value={cell.season_key}
                      />
                      <Input
                        name="daily_rate"
                        type="number"
                        min={0}
                        step="0.01"
                        defaultValue={cell.daily_rate ?? ""}
                        placeholder="—"
                        disabled={isPending}
                        className="min-w-[5.5rem] max-w-[7rem]"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {ratesState.error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {ratesState.error}
          </p>
        ) : null}
        {ratesState.success ? (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {ratesState.success}
          </p>
        ) : null}
        <Button type="submit" disabled={isPending}>
          {ratesPending ? "Speichern…" : "Saisonpreise speichern"}
        </Button>
      </form>
    </div>
  );
}
