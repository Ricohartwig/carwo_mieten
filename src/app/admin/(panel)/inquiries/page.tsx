import { InquiryList } from "@/components/admin/InquiryList";
import { listInquiries } from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Kundenanfragen",
};

export const instant = false;

async function InquiriesSection() {
  const inquiries = await listInquiries();
  return <InquiryList inquiries={inquiries} />;
}

export default function AdminInquiriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Kundenanfragen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kauf- und Verlängerungsanfragen der Mieter – Status setzen oder
          erledigte Einträge aufräumen.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <InquiriesSection />
      </Suspense>
    </div>
  );
}
