import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";
import { ExportsSubNav } from "@/components/admin/ExportsSubNav";
import { loadAnalyticsDashboard } from "@/lib/admin/analytics";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Auswertungen",
};

export const instant = false;

async function AnalyticsSection() {
  const data = await loadAnalyticsDashboard(12);
  return <AnalyticsDashboard data={data} />;
}

export default function AdminExportsAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Exporte / Auswertungen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kennzahlen für Betrieb und Vertrieb: Anfragen, Umsatz, Auslastung,
          Schäden, Bewertungen und mehr.
        </p>
      </div>
      <ExportsSubNav />
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <AnalyticsSection />
      </Suspense>
    </div>
  );
}
