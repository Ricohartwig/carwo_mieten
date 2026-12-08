import { DamageReportList } from "@/components/admin/DamageReportList";
import { listDamageReports } from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Schadenmeldungen",
};

export const instant = false;

async function ReportsSection() {
  const reports = await listDamageReports();
  return <DamageReportList reports={reports} />;
}

export default function AdminDamageReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Schadenmeldungen</h1>
        <p className="mt-1 text-sm text-slate-600">
          Vorschäden und Unterwegs-Meldungen mit Foto – Status für Teile-Bestellung
          vor Rückkehr setzen.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <ReportsSection />
      </Suspense>
    </div>
  );
}
