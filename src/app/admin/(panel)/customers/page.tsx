import { CustomerDuplicatesPanel } from "@/components/admin/CustomerDuplicatesPanel";
import { CustomerList } from "@/components/admin/CustomerList";
import {
  listCustomerDuplicateGroups,
  listCustomers,
} from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Mieter",
};

export const instant = false;

async function CustomersSection() {
  const [customers, duplicateGroups] = await Promise.all([
    listCustomers(),
    listCustomerDuplicateGroups(),
  ]);
  return (
    <div className="space-y-6">
      <CustomerDuplicatesPanel groups={duplicateGroups} />
      <CustomerList customers={customers} />
    </div>
  );
}

export default function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Mieter
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Stammdaten pflegen, Adressen hinterlegen und Buchungen je Mieter
          einsehen. Doppelte werden über E-Mail/Telefon erkannt.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <CustomersSection />
      </Suspense>
    </div>
  );
}
