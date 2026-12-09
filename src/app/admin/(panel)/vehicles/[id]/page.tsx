import { VehicleForm } from "@/components/admin/VehicleForm";
import { getVehicle } from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Fahrzeug bearbeiten",
};

export const instant = false;

async function EditVehicleContent({ id }: { id: string }) {
  const vehicle = await getVehicle(id);
  if (!vehicle) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/vehicles"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          ← Zurück zum Fuhrpark
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
              {vehicle.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">Fahrzeug bearbeiten</p>
          </div>
          <Link
            href={`/admin/vehicles/${id}/history`}
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Fahrzeughistorie öffnen
          </Link>
        </div>
      </div>
      <VehicleForm vehicle={vehicle} />
    </div>
  );
}

export default async function EditVehiclePage({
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
      <EditVehicleContent id={id} />
    </Suspense>
  );
}
