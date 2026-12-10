"use client";

import { formatDateDe } from "@/lib/utils/format";
import { Lock, CalendarClock } from "lucide-react";

type Props = {
  startDate: string;
  /** Kompakte Variante für Startseite / Karten. */
  compact?: boolean;
};

/** Hinweis: konkretes Fahrzeug erst am Abholtag. */
export function CategoryLockedNotice({ startDate, compact = false }: Props) {
  if (compact) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-carwo-yellow/50 bg-carwo-yellow/15 px-3 py-3 text-sm text-carwo-ink">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Dein konkretes Fahrzeug mit Kennzeichen und Technikdaten wird am{" "}
          <strong>{formatDateDe(startDate)}</strong> freigeschaltet.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-carwo-border bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-carwo-yellow/30 text-carwo-ink">
          <CalendarClock className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-carwo-ink">
            Kategorie gebucht – Fahrzeug folgt
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Du hast eine Mietklasse gebucht. Am Abholtag{" "}
            <strong>{formatDateDe(startDate)}</strong> schalten wir das
            zugewiesene Fahrzeug frei: Kennzeichen, Maße, Grundrisse, Tank &amp;
            Maßkarte.
          </p>
        </div>
      </div>
    </div>
  );
}
