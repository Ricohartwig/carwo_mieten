import { HeuteCockpit } from "@/components/admin/HeuteCockpit";
import { loadHeuteCockpitData } from "@/lib/admin/heute-cockpit";
import { formatDateDe } from "@/lib/utils/format";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Heute",
};

export const instant = false;

async function HeuteContent() {
  const data = await loadHeuteCockpitData();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
          Vor Ort
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Heute
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {formatDateDe(data.today)} · Abfahrten, Rückgaben, Protokolle,
          Zahlungen und Schäden auf einen Blick.
        </p>
      </div>

      <HeuteCockpit data={data} />
    </div>
  );
}

export default function HeutePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      }
    >
      <HeuteContent />
    </Suspense>
  );
}
