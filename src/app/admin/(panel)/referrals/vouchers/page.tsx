import { ReferralsSubNav } from "@/components/admin/ReferralsSubNav";
import { VoucherForm } from "@/components/admin/VoucherForm";
import { VoucherList } from "@/components/admin/VoucherList";
import {
  listVouchers,
  summarizeVouchers,
} from "@/lib/admin/data";
import { formatEuro } from "@/lib/utils/format";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Gutscheine",
};

export const instant = false;

async function VouchersSection() {
  const vouchers = await listVouchers();
  const stats = summarizeVouchers(vouchers);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Gesamt" value={String(stats.total)} />
        <StatCard
          label="Offen (ausgestellt)"
          value={String(stats.issued)}
          hint={formatEuro(stats.openValueEur)}
        />
        <StatCard label="Eingelöst" value={String(stats.redeemed)} hint={formatEuro(stats.redeemedValueEur)} />
        <StatCard
          label="Entwurf / Storno"
          value={`${stats.draft} / ${stats.voided}`}
        />
      </div>

      <VoucherForm mode="create" />
      <VoucherList vouchers={vouchers} />
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-slate-900">
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export default function AdminVouchersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Gutscheine
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Gutscheine für Kunden anlegen, A4 drucken oder per E-Mail mit
          persönlichem Text versenden – inkl. Empfehlungs-Belohnungen.
        </p>
      </div>

      <ReferralsSubNav />

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <VouchersSection />
      </Suspense>
    </div>
  );
}
