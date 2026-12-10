import { HeuteCockpit } from "@/components/admin/HeuteCockpit";
import { loadHeuteCockpitData } from "@/lib/admin/heute-cockpit";
import { formatDateDe } from "@/lib/utils/format";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Heute",
};

export const instant = false;

export default async function HeutePage() {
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
