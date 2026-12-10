import { RentalSettingsForm } from "@/components/admin/RentalSettingsForm";
import {
  listRentalSettings,
  rentalSettingsMap,
} from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Katalog-Einstellungen",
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
        <p className="text-sm">
          <Link
            href="/admin/rental"
            className="font-medium text-slate-600 hover:text-slate-900"
          >
            ← Katalog
          </Link>
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Einstellungen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Station, Mietregeln, Übergabezeiten, Zahlungsziele,
          Zahlungserinnerungs-Text, Kontakt und Embed-Allowlist.
        </p>
      </div>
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
