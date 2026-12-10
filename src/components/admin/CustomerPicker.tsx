"use client";

import { searchCustomersAction } from "@/app/admin/(panel)/customers/actions";
import { Search, UserRoundPlus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

export type CustomerPickerValue = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  street: string | null;
  house_number: string | null;
  postal_code: string | null;
  city: string | null;
};

type Props = {
  initialCustomer?: CustomerPickerValue | null;
  onSelect?: (customer: CustomerPickerValue | null) => void;
  /** Hidden input name for customer_id */
  name?: string;
  /** Link zum CMS (default). `null` = kein Link; dann `onCreateClick` nutzen. */
  createHref?: string | null;
  onCreateClick?: () => void;
};

export function CustomerPicker({
  initialCustomer = null,
  onSelect,
  name = "customer_id",
  createHref = "/admin/customers/new",
  onCreateClick,
}: Props) {
  const [selected, setSelected] = useState<CustomerPickerValue | null>(
    initialCustomer,
  );
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CustomerPickerValue[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setSelected(initialCustomer);
  }, [initialCustomer]);

  useEffect(() => {
    if (!open) return;
    const handle = window.setTimeout(() => {
      startTransition(async () => {
        const result = await searchCustomersAction(query);
        if (result.error) {
          setError(result.error);
          setResults([]);
          return;
        }
        setError(null);
        setResults(result.customers);
      });
    }, 180);
    return () => window.clearTimeout(handle);
  }, [query, open]);

  function pick(customer: CustomerPickerValue) {
    setSelected(customer);
    setOpen(false);
    setQuery("");
    onSelect?.(customer);
  }

  function clear() {
    setSelected(null);
    onSelect?.(null);
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={selected?.id ?? ""} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-slate-800">Mieter aus CMS</p>
        {onCreateClick ? (
          <button
            type="button"
            onClick={onCreateClick}
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 underline-offset-2 hover:underline"
          >
            <UserRoundPlus className="h-3.5 w-3.5" />
            Neu anlegen
          </button>
        ) : createHref ? (
          <Link
            href={createHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 underline-offset-2 hover:underline"
          >
            <UserRoundPlus className="h-3.5 w-3.5" />
            Neu anlegen
          </Link>
        ) : null}
      </div>

      {selected ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {selected.name}
            </p>
            <p className="truncate text-xs text-slate-500">
              {[selected.email, selected.phone].filter(Boolean).join(" · ") ||
                "Keine Kontaktdaten"}
            </p>
          </div>
          <button
            type="button"
            onClick={clear}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-800"
            aria-label="Auswahl entfernen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Mieter suchen…"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
          {open ? (
            <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              {pending ? (
                <li className="px-3 py-2 text-sm text-slate-500">Suche…</li>
              ) : results.length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-500">
                  Keine Treffer
                </li>
              ) : (
                results.map((customer) => (
                  <li key={customer.id}>
                    <button
                      type="button"
                      onClick={() => pick(customer)}
                      className="flex w-full flex-col items-start px-3 py-2 text-left hover:bg-amber-50"
                    >
                      <span className="text-sm font-medium text-slate-900">
                        {customer.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {[customer.email, customer.phone, customer.city]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          ) : null}
        </div>
      )}
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
      <p className="text-xs text-slate-500">
        Auswahl füllt Name und E-Mail im Formular. Stammdaten pflegen unter Mieter.
      </p>
    </div>
  );
}
