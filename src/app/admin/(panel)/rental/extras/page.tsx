import { RentalExtrasManager } from "@/components/admin/RentalExtrasManager";
import { RentalSubNav } from "@/components/admin/RentalSubNav";
import { listRentalExtras } from "@/lib/admin/data";
import type { Metadata } from "next";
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
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Extras & Zubehör
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Zusatzleistungen und Zubehör mit Preis – für Checkout und Embed.
        </p>
      </div>
      <RentalSubNav />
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
