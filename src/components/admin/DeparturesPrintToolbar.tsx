"use client";

import { Button } from "@/components/ui/Button";
import { Printer } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  date: string;
  today: string;
};

export function DeparturesPrintToolbar({ date, today }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useState(date);

  function goToDate(next: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(next)) return;
    setValue(next);
    startTransition(() => {
      const q = next === today ? "" : `?date=${next}`;
      router.push(`/admin/print/abfahrten${q}`);
    });
  }

  return (
    <div className="print:hidden mb-6 flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="space-y-2">
        <div>
          <p className="font-semibold text-slate-900">Abfahrten-Protokoll</p>
          <p className="text-sm text-slate-600">
            Kompakt für Übergaben – Mieter, Fahrzeug, Schäden, Extras. Ohne
            Zubehör.
          </p>
        </div>
        <label className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
          <span className="font-medium">Abfahrtstag</span>
          <input
            type="date"
            value={value}
            disabled={pending}
            onChange={(e) => goToDate(e.target.value)}
            className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
          />
          {value !== today ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => goToDate(today)}
              className="min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              Heute
            </button>
          ) : null}
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
        >
          Zurück zum Cockpit
        </Link>
        <Button type="button" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Drucken / PDF
        </Button>
      </div>
    </div>
  );
}
