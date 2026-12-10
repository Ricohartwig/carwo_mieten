"use client";

import type { CustomerWithBookingCount } from "@/lib/admin/data";
import { Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type Props = {
  customers: CustomerWithBookingCount[];
};

function formatAddress(customer: CustomerWithBookingCount): string {
  const line1 = [customer.street, customer.house_number].filter(Boolean).join(" ");
  const line2 = [customer.postal_code, customer.city].filter(Boolean).join(" ");
  return [line1, line2].filter(Boolean).join(", ") || "–";
}

export function CustomerList({ customers }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((customer) => {
      const haystack = [
        customer.name,
        customer.email ?? "",
        customer.phone ?? "",
        customer.city ?? "",
        customer.postal_code ?? "",
        customer.company ?? "",
        customer.street ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [customers, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, E-Mail, Telefon, Ort…"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </label>
        <Link
          href="/admin/customers/new"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
        >
          + Mieter anlegen
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
          <UserRound className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            Keine Mieter gefunden.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Lege den ersten Mieter an oder passe die Suche an.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {filtered.map((customer) => (
            <li key={customer.id}>
              <Link
                href={`/admin/customers/${customer.id}`}
                className="flex flex-col gap-2 px-4 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {customer.name}
                    {customer.company ? (
                      <span className="ml-2 text-sm font-normal text-slate-500">
                        · {customer.company}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 truncate text-sm text-slate-600">
                    {[customer.email, customer.phone].filter(Boolean).join(" · ") ||
                      "Keine Kontaktdaten"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {formatAddress(customer)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {customer.booking_count} Buchung
                  {customer.booking_count === 1 ? "" : "en"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
