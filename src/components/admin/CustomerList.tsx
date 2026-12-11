"use client";

import { Badge } from "@/components/ui/Badge";
import type { CustomerWithBookingCount } from "@/lib/admin/data";
import { formatDateDe } from "@/lib/utils/format";
import { Mail, Phone, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type Props = {
  customers: CustomerWithBookingCount[];
};

type FilterId =
  | "alle"
  | "stammkunden"
  | "mit-buchung"
  | "ohne-kontakt"
  | "ohne-email"
  | "kommend";

type SortId = "name" | "buchungen" | "naechste" | "aktualisiert";

function formatAddress(customer: CustomerWithBookingCount): string {
  const line1 = [customer.street, customer.house_number].filter(Boolean).join(" ");
  const line2 = [customer.postal_code, customer.city].filter(Boolean).join(" ");
  return [line1, line2].filter(Boolean).join(", ") || "–";
}

function missingContact(customer: CustomerWithBookingCount): boolean {
  return !customer.email?.trim() || !customer.phone?.trim();
}

export function CustomerList({ customers }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("alle");
  const [sort, setSort] = useState<SortId>("name");

  const stats = useMemo(() => {
    const stammkunden = customers.filter((c) => c.is_stammkunde).length;
    const mitBuchung = customers.filter((c) => c.booking_count > 0).length;
    const ohneKontakt = customers.filter(missingContact).length;
    const kommend = customers.filter((c) => c.next_start_date).length;
    return {
      total: customers.length,
      stammkunden,
      mitBuchung,
      ohneKontakt,
      kommend,
    };
  }, [customers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = customers;

    if (filter === "stammkunden") {
      rows = rows.filter((c) => c.is_stammkunde);
    } else if (filter === "mit-buchung") {
      rows = rows.filter((c) => c.booking_count > 0);
    } else if (filter === "ohne-kontakt") {
      rows = rows.filter(missingContact);
    } else if (filter === "ohne-email") {
      rows = rows.filter((c) => !c.email?.trim());
    } else if (filter === "kommend") {
      rows = rows.filter((c) => Boolean(c.next_start_date));
    }

    if (q) {
      rows = rows.filter((customer) => {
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
    }

    const sorted = [...rows];
    sorted.sort((a, b) => {
      switch (sort) {
        case "buchungen":
          return (
            b.confirmed_booking_count - a.confirmed_booking_count ||
            a.name.localeCompare(b.name, "de")
          );
        case "naechste": {
          const an = a.next_start_date ?? "9999";
          const bn = b.next_start_date ?? "9999";
          return an.localeCompare(bn) || a.name.localeCompare(b.name, "de");
        }
        case "aktualisiert":
          return (
            b.updated_at.localeCompare(a.updated_at) ||
            a.name.localeCompare(b.name, "de")
          );
        case "name":
        default:
          return a.name.localeCompare(b.name, "de");
      }
    });
    return sorted;
  }, [customers, filter, query, sort]);

  const filters: Array<{ id: FilterId; label: string; count: number }> = [
    { id: "alle", label: "Alle", count: stats.total },
    { id: "stammkunden", label: "Stammkunden", count: stats.stammkunden },
    { id: "mit-buchung", label: "Mit Buchung", count: stats.mitBuchung },
    { id: "kommend", label: "Nächste Reise", count: stats.kommend },
    { id: "ohne-kontakt", label: "Kontakt lückenhaft", count: stats.ohneKontakt },
    {
      id: "ohne-email",
      label: "Ohne E-Mail",
      count: customers.filter((c) => !c.email?.trim()).length,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Mieter" value={stats.total} />
        <StatCard label="Stammkunden" value={stats.stammkunden} hint="≥ 2 bestätigte Buchungen" />
        <StatCard label="Mit Buchung" value={stats.mitBuchung} />
        <StatCard
          label="Kontakt lückenhaft"
          value={stats.ohneKontakt}
          warn={stats.ohneKontakt > 0}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, E-Mail, Telefon, Ort…"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <span className="shrink-0">Sortierung</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortId)}
              className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              <option value="name">Name</option>
              <option value="buchungen">Buchungen</option>
              <option value="naechste">Nächste Reise</option>
              <option value="aktualisiert">Zuletzt geändert</option>
            </select>
          </label>
          <Link
            href="/admin/customers/new"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
          >
            + Mieter anlegen
          </Link>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={[
              "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition",
              filter === item.id
                ? "border-amber-500 bg-amber-50 text-slate-900"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            ].join(" ")}
          >
            {item.label}
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs tabular-nums text-slate-600">
              {item.count}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
          <UserRound className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            Keine Mieter gefunden.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Lege den ersten Mieter an oder passe Filter/Suche an.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {filtered.map((customer) => (
            <li key={customer.id}>
              <Link
                href={`/admin/customers/${customer.id}`}
                className="flex flex-col gap-3 px-4 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold text-slate-900">
                      {customer.name}
                      {customer.company ? (
                        <span className="ml-2 text-sm font-normal text-slate-500">
                          · {customer.company}
                        </span>
                      ) : null}
                    </p>
                    {customer.is_stammkunde ? (
                      <Badge tone="accent">Stammkunde</Badge>
                    ) : null}
                    {missingContact(customer) ? (
                      <Badge tone="warning">Kontakt unvollständig</Badge>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                    {customer.email ? (
                      <span className="inline-flex items-center gap-1 truncate">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {customer.email}
                      </span>
                    ) : (
                      <span className="text-orange-700">Keine E-Mail</span>
                    )}
                    {customer.phone ? (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {customer.phone}
                      </span>
                    ) : (
                      <span className="text-orange-700">Kein Telefon</span>
                    )}
                  </div>
                  <p className="truncate text-xs text-slate-500">
                    {formatAddress(customer)}
                    {customer.next_start_date
                      ? ` · nächste Reise ${formatDateDe(customer.next_start_date)}`
                      : customer.last_start_date
                        ? ` · zuletzt ${formatDateDe(customer.last_start_date)}`
                        : ""}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {customer.booking_count} Buchung
                  {customer.booking_count === 1 ? "" : "en"}
                  {customer.confirmed_booking_count > 0
                    ? ` · ${customer.confirmed_booking_count} bestätigt`
                    : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  warn,
}: {
  label: string;
  value: number;
  hint?: string;
  warn?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </p>
      <p
        className={[
          "mt-1 font-[family-name:var(--font-syne)] text-2xl font-semibold tabular-nums",
          warn ? "text-orange-700" : "text-slate-900",
        ].join(" ")}
      >
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}
