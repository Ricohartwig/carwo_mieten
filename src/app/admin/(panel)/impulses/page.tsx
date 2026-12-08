import { ImpulseSettings } from "@/components/admin/ImpulseSettings";
import {
  listJourneyImpulses,
  listRecentImpulseLogs,
} from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Reise-Impulse",
};

export const instant = false;

async function ImpulsesSection() {
  const [impulses, logs] = await Promise.all([
    listJourneyImpulses(),
    listRecentImpulseLogs(20),
  ]);
  return <ImpulseSettings impulses={impulses} logs={logs} />;
}

export default function AdminImpulsesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Reise-Impulse
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Globale Regeln für zeitgesteuerte Push- und E-Mail-Hinweise während
          der Miete – relativer Zeitpunkt, Uhrzeit (Europe/Berlin), Kanäle und
          Texte sind editierbar.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <ImpulsesSection />
      </Suspense>
    </div>
  );
}
