import { ReferralList } from "@/components/admin/ReferralList";
import { ReferralsSubNav } from "@/components/admin/ReferralsSubNav";
import { listReferrals } from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
            Empfehlungen
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Freunde-werben-Freunde-Codes – Einlösungen verbuchen und direkt einen
            Gutschein für den Empfehler ausstellen.
          </p>
        </div>
        <Link
          href="/admin/referrals/vouchers"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white"
        >
          Zu den Gutscheinen
        </Link>
      </div>

      <ReferralsSubNav />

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
