import { WorkshopInspectionsPanel } from "@/components/admin/WorkshopInspectionsPanel";
import { listVehicles } from "@/lib/admin/data";
import {
  collectVehicleInspections,
  openWorkshopInspections,
} from "@/lib/admin/vehicle-inspections";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Werkstatt",
};

export const instant = false;

async function WorkshopSection() {
  const vehicles = await listVehicles();
  const openItems = openWorkshopInspections(vehicles);
  const allItems = collectVehicleInspections(vehicles);

  const overdue = openItems.filter((item) => item.status === "overdue").length;
  const warn = openItems.filter((item) => item.status === "warn").length;
  const missing = openItems.filter((item) => item.status === "missing").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Überfällig" value={String(overdue)} tone="danger" />
        <Stat label="Bald fällig (≤30 Tage)" value={String(warn)} tone="warn" />
        <Stat label="Nicht erfasst" value={String(missing)} tone="neutral" />
      </div>
      <WorkshopInspectionsPanel openItems={openItems} allItems={allItems} />
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "danger" | "warn" | "neutral";
}) {
  const toneClass =
    tone === "danger"
      ? "border-rose-200 bg-rose-50 text-rose-900"
      : tone === "warn"
        ? "border-amber-200 bg-amber-50 text-amber-950"
        : "border-slate-200 bg-white text-slate-900";
  return (
    <div className={`rounded-2xl border px-4 py-3 shadow-sm ${toneClass}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
        {label}
      </p>
      <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold">
        {value}
      </p>
    </div>
  );
}

export default function AdminWerkstattPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Werkstatt
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Offene Prüfungen: TÜV, Gasprüfung, Dichtheit und Durchsicht – jährlich
          Pflicht, Warnung einen Monat vorher.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <WorkshopSection />
      </Suspense>
    </div>
  );
}
