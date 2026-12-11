import { RentalSettingsForm } from "@/components/admin/RentalSettingsForm";
import { RentalSubNav } from "@/components/admin/RentalSubNav";
import {
  listRentalSettings,
  rentalSettingsMap,
} from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Einstellungen",
};

export const instant = false;

async function SettingsSection() {
  const settings = await listRentalSettings();
  return <RentalSettingsForm settings={rentalSettingsMap(settings)} />;
}

export default function AdminRentalSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Einstellungen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Station, Mietregeln, Zahlungsbeträge, Übergabezeiten und Embed –
          klar in Abschnitte getrennt.
        </p>
      </div>
      <RentalSubNav />
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <SettingsSection />
      </Suspense>
    </div>
  );
}
