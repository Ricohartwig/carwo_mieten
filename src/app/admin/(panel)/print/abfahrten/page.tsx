import { DeparturesPrintSheet } from "@/components/admin/DeparturesPrintSheet";
import { DeparturesPrintToolbar } from "@/components/admin/DeparturesPrintToolbar";
import { listTodaysDeparturesPrintPack } from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Heutige Abfahrten drucken",
};

export const instant = false;

async function DeparturesPrintContent() {
  const pack = await listTodaysDeparturesPrintPack();

  return (
    <div className="space-y-0">
      <DeparturesPrintToolbar />
      <DeparturesPrintSheet date={pack.date} items={pack.items} />
    </div>
  );
}

export default function PrintDeparturesPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <DeparturesPrintContent />
    </Suspense>
  );
}
