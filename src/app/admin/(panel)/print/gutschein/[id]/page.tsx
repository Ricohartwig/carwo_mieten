import { AdminPrintToolbar } from "@/components/admin/AdminPrintToolbar";
import { VoucherPrintSheet } from "@/components/admin/VoucherPrintSheet";
import { getVoucher } from "@/lib/admin/data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Gutschein drucken",
};

export const instant = false;

async function PrintContent({ id }: { id: string }) {
  const voucher = await getVoucher(id);
  if (!voucher) notFound();

  return (
    <div>
      <AdminPrintToolbar
        title={`Gutschein ${voucher.code}`}
        description={`${voucher.recipient_name} · A4-Druck`}
        backHref={`/admin/referrals/vouchers/${voucher.id}`}
        backLabel="Zurück zum Gutschein"
      />
      <VoucherPrintSheet voucher={voucher} />
    </div>
  );
}

export default async function PrintVoucherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <PrintContent id={id} />
    </Suspense>
  );
}
