import { RentalRatesForm } from "@/components/admin/RentalRatesForm";
import { listRentalCategoryRates } from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Tagessätze",
};

export const instant = false;

async function RatesSection() {
  const rates = await listRentalCategoryRates();
  return <RentalRatesForm rates={rates} />;
}

export default function AdminRentalRatesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm">
          <Link
            href="/admin/rental"
            className="font-medium text-slate-600 hover:text-slate-900"
          >
            ← Vermietung
          </Link>
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Tagessätze
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Preise je bestehender Mietklasse (Fuhrpark-Kategorien).
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <RatesSection />
      </Suspense>
    </div>
  );
}
