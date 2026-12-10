import { CustomerDetailView } from "@/components/admin/CustomerDetailView";
import { getCustomer } from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Mieter",
};

export const instant = false;

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomer(id);
  if (!customer) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/customers"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          ← Alle Mieter
        </Link>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          {customer.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Stammdaten bearbeiten und Buchungen einsehen.
        </p>
      </div>
      <CustomerDetailView customer={customer} />
    </div>
  );
}
