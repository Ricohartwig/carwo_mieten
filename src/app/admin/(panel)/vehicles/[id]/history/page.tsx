import { VehicleHistoryView } from "@/components/admin/VehicleHistoryView";
import { getVehicleHistory } from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Fahrzeughistorie",
};

export const instant = false;

async function HistoryContent({ id }: { id: string }) {
  const history = await getVehicleHistory(id);
  if (!history) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/admin/vehicles/${id}`}
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          ← Zurück zum Fahrzeug
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Fahrzeughistorie
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Schäden und zurückliegende Mieten – extra Ansicht neben der Stammdatenpflege.
        </p>
      </div>
      <VehicleHistoryView history={history} />
    </div>
  );
}

export default async function VehicleHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <HistoryContent id={id} />
    </Suspense>
  );
}
