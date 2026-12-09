"use client";

import {
  MIETKLASSE_CODES,
  MIETKLASSE_FAMILY_LABELS,
  type MietklasseFamily,
} from "@/lib/mietklassen";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

const FAMILIES = Object.keys(MIETKLASSE_FAMILY_LABELS) as MietklasseFamily[];

type CategoryFiltersProps = {
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  selectedFamilies: string[];
  selectedGroups: string[];
  embed?: boolean;
};

export function CategoryFilters({
  start,
  end,
  startTime,
  endTime,
  selectedFamilies,
  selectedGroups,
  embed = false,
}: CategoryFiltersProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [families, setFamilies] = useState<string[]>(selectedFamilies);
  const [groups, setGroups] = useState<string[]>(selectedGroups);

  const allFamiliesSelected = families.length === 0;
  const allGroupsSelected = groups.length === 0;

  const familySet = useMemo(() => new Set(families), [families]);
  const groupSet = useMemo(() => new Set(groups), [groups]);

  function push(nextFamilies: string[], nextGroups: string[]) {
    const qs = new URLSearchParams();
    qs.set("start", start);
    qs.set("end", end);
    qs.set("startTime", startTime);
    qs.set("endTime", endTime);
    if (nextFamilies.length) qs.set("families", nextFamilies.join(","));
    if (nextGroups.length) qs.set("groups", nextGroups.join(","));
    if (embed) qs.set("embed", "1");
    startTransition(() => {
      router.push(`/buchen?${qs.toString()}`);
    });
  }

  function toggleFamily(code: string) {
    let next: string[];
    if (allFamiliesSelected) {
      next = FAMILIES.filter((f) => f !== code);
    } else if (familySet.has(code)) {
      next = families.filter((f) => f !== code);
      if (next.length === FAMILIES.length) next = [];
    } else {
      next = [...families, code];
      if (next.length === FAMILIES.length) next = [];
    }
    setFamilies(next);
    push(next, groups);
  }

  function toggleGroup(code: string) {
    let next: string[];
    if (allGroupsSelected) {
      next = MIETKLASSE_CODES.filter((g) => g !== code);
    } else if (groupSet.has(code)) {
      next = groups.filter((g) => g !== code);
      if (next.length === MIETKLASSE_CODES.length) next = [];
    } else {
      next = [...groups, code];
      if (next.length === MIETKLASSE_CODES.length) next = [];
    }
    setGroups(next);
    push(families, next);
  }

  function reset() {
    setFamilies([]);
    setGroups([]);
    push([], []);
  }

  return (
    <aside className="carwo-rise rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-carwo-ink">Filter</h2>
        {pending ? (
          <span className="text-xs text-slate-400">Aktualisiere…</span>
        ) : null}
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Kategorie
        </p>
        <ul className="mt-2 space-y-1.5">
          {FAMILIES.map((code) => {
            const checked = allFamiliesSelected || familySet.has(code);
            return (
              <li key={code}>
                <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-sm text-slate-700 hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFamily(code)}
                    className="h-4 w-4 rounded border-slate-300 text-carwo-ink focus:ring-carwo-yellow"
                  />
                  {MIETKLASSE_FAMILY_LABELS[code]}
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Fahrzeuggruppe
        </p>
        <ul className="mt-2 max-h-56 space-y-1.5 overflow-y-auto pr-1">
          {MIETKLASSE_CODES.map((code) => {
            const checked = allGroupsSelected || groupSet.has(code);
            return (
              <li key={code}>
                <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-sm text-slate-700 hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleGroup(code)}
                    className="h-4 w-4 rounded border-slate-300 text-carwo-ink focus:ring-carwo-yellow"
                  />
                  {code}
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-carwo-yellow px-4 text-sm font-semibold text-carwo-ink transition hover:brightness-105"
      >
        Alle Filter zurücksetzen
      </button>
    </aside>
  );
}
