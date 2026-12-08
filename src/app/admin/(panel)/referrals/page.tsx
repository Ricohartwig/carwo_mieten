import { ReferralList } from "@/components/admin/ReferralList";
import { listReferrals } from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Empfehlungen",
};

export const instant = false;

async function ReferralsSection() {
  const referrals = await listReferrals();
  return <ReferralList referrals={referrals} />;
}

export default function AdminReferralsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Empfehlungen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Freunde-werben-Freunde-Codes – Einlösungen verbuchen und Gutschein für
          den Empfehler nicht vergessen.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <ReferralsSection />
      </Suspense>
    </div>
  );
}
