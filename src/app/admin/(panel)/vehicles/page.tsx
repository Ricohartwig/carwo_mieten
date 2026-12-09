import { VehicleList } from "@/components/admin/VehicleList";
import { listVehicles } from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Fuhrpark",
};

export const instant = false;

async function VehiclesContent() {
  const vehicles = await listVehicles();
  return <VehicleList vehicles={vehicles} />;
}

export default function AdminVehiclesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Fuhrpark
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Fahrzeuge anlegen, Namen und Fotos pflegen, Reihenfolge sortieren –
          ohne externe Bild-Links.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <VehiclesContent />
      </Suspense>
    </div>
  );
}
