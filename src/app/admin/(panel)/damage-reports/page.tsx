import { DamageAuditLog } from "@/components/admin/DamageAuditLog";
import { DamageReportList } from "@/components/admin/DamageReportList";
import {
  listClosedDamageReports,
  listDamageReports,
} from "@/lib/admin/data";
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

async function AuditSection() {
  const closed = await listClosedDamageReports();
  return <DamageAuditLog reports={closed} />;
}

export default function AdminDamageReportsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Schadenmeldungen</h1>
        <p className="mt-1 text-sm text-slate-600">
          Schaden-Chats mit Foto-Thread lesen und beantworten. Nach „Behoben“
          geht der Verlauf inkl. Audit (Admin + Zeitpunkt) an die Werkstatt.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <ReportsSection />
      </Suspense>
      <Suspense
        fallback={
          <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <AuditSection />
      </Suspense>
    </div>
  );
}
