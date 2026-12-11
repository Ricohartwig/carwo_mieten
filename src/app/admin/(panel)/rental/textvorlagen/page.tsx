import { RentalSubNav } from "@/components/admin/RentalSubNav";
import { TextTemplatesForm } from "@/components/admin/TextTemplatesForm";
import { listRentalSettings, rentalSettingsMap } from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Textvorlagen",
};

export const instant = false;

async function TemplatesSection() {
  const settings = await listRentalSettings();
  return <TextTemplatesForm settings={rentalSettingsMap(settings)} />;
}

export default function AdminRentalTextTemplatesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Textvorlagen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          E-Mails, Hinweise und Begrüßungstexte zentral anpassen – inkl.
          Platzhalter und Kopieren.
        </p>
      </div>
      <RentalSubNav />
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <TemplatesSection />
      </Suspense>
    </div>
  );
}
