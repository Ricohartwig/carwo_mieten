import { CustomerForm } from "@/components/admin/CustomerForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mieter anlegen",
};

export const instant = false;

export default function AdminNewCustomerPage() {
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
          Mieter anlegen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Name, Kontakt und Adresse – Buchungen kannst du danach verknüpfen.
        </p>
      </div>
      <CustomerForm />
    </div>
  );
}
