import { DeparturesPrintSheet } from "@/components/admin/DeparturesPrintSheet";
import { DeparturesPrintToolbar } from "@/components/admin/DeparturesPrintToolbar";
import { listDeparturesPrintPack } from "@/lib/admin/data";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Abfahrten drucken",
};

export const instant = false;

function resolvePrintDate(raw: string | string[] | undefined): string | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return undefined;
}

async function DeparturesPrintContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const requested = resolvePrintDate(params.date);
  const pack = await listDeparturesPrintPack(requested);
  const today = berlinTodayIsoDate();

  return (
    <div className="space-y-0">
      <DeparturesPrintToolbar date={pack.date} today={today} />
      <DeparturesPrintSheet date={pack.date} items={pack.items} />
    </div>
  );
}

export default function PrintDeparturesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <DeparturesPrintContent searchParams={searchParams} />
    </Suspense>
  );
}
