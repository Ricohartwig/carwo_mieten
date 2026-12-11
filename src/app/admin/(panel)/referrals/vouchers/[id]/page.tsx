import { ReferralsSubNav } from "@/components/admin/ReferralsSubNav";
import { VoucherDetailPanel } from "@/components/admin/VoucherDetailPanel";
import { getVoucher } from "@/lib/admin/data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Gutschein",
};

export const instant = false;

async function Detail({
  id,
  justCreated,
}: {
  id: string;
  justCreated: boolean;
}) {
  const voucher = await getVoucher(id);
  if (!voucher) notFound();
  return <VoucherDetailPanel voucher={voucher} justCreated={justCreated} />;
}

export default async function AdminVoucherDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const { created } = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Gutschein-Detail
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Drucken, per Mail senden, einlösen oder bearbeiten.
        </p>
      </div>

      <ReferralsSubNav />

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <Detail id={id} justCreated={created === "1"} />
      </Suspense>
    </div>
  );
}
