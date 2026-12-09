import { RentalExtrasManager } from "@/components/admin/RentalExtrasManager";
import { listRentalExtras } from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Extras & Zubehör",
};

export const instant = false;

async function ExtrasSection() {
  const extras = await listRentalExtras();
  return <RentalExtrasManager extras={extras} />;
}

export default function AdminRentalExtrasPage() {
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
          Extras & Zubehör
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Zusatzleistungen und Zubehör mit Preis – für Checkout und Embed.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <ExtrasSection />
      </Suspense>
    </div>
  );
}
