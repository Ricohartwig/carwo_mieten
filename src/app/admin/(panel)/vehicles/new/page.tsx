import { VehicleForm } from "@/components/admin/VehicleForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Fahrzeug anlegen",
};

export const instant = false;

export default function NewVehiclePage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/vehicles"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          ← Zurück zum Fuhrpark
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Fahrzeug anlegen
        </h1>
      </div>
      <VehicleForm />
    </div>
  );
}
