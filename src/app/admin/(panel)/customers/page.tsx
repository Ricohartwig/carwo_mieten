import { CustomerDuplicatesPanel } from "@/components/admin/CustomerDuplicatesPanel";
import { CustomerList } from "@/components/admin/CustomerList";
import { OrphanBookingsPanel } from "@/components/admin/OrphanBookingsPanel";
import {
  listCustomerDuplicateGroups,
  listCustomers,
  listOrphanBookings,
} from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Mieter",
};

export const instant = false;

async function CustomersSection() {
  const [customers, duplicateGroups, orphanBookings] = await Promise.all([
    listCustomers(),
    listCustomerDuplicateGroups(),
    listOrphanBookings(),
  ]);
  return (
    <div className="space-y-6">
      <OrphanBookingsPanel bookings={orphanBookings} />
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
          CRM: suchen, filtern, Orphan-Buchungen verknüpfen, Kontakte aus
          Buchungen übernehmen, Doppelte mergen.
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
