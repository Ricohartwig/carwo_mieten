"use client";

import { Badge } from "@/components/ui/Badge";
import type { VoucherWithRelations } from "@/lib/admin/data";
import { formatDateDe, formatEuro } from "@/lib/utils/format";
import { VOUCHER_KINDS, VOUCHER_STATUSES, type VoucherStatus } from "@/types/database";
import { Mail, Printer, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type Props = {
  vouchers: VoucherWithRelations[];
};

function statusTone(status: VoucherStatus) {
  switch (status) {
    case "issued":
      return "accent" as const;
    case "redeemed":
      return "success" as const;
    case "void":
      return "neutral" as const;
    default:
      return "warning" as const;
  }
}

function kindLabel(kind: string) {
  return VOUCHER_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

function statusLabel(status: string) {
  return (
    VOUCHER_STATUSES.find((item) => item.value === status)?.label ?? status
  );
}

export function VoucherList({ vouchers }: Props) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vouchers.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (!q) return true;
      const haystack = [
        item.code,
        item.recipient_name,
        item.recipient_email ?? "",
        item.title,
        item.customers?.name ?? "",
        item.bookings?.booking_number ?? "",
        item.referrals?.referral_code ?? "",
        item.notes ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [vouchers, query, statusFilter, kindFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <label className="relative block min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Code, Name, E-Mail, Buchung…"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800"
        >
          <option value="all">Alle Status</option>
          {VOUCHER_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
        <select
          value={kindFilter}
          onChange={(event) => setKindFilter(event.target.value)}
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800"
        >
          <option value="all">Alle Arten</option>
          {VOUCHER_KINDS.map((kind) => (
            <option key={kind.value} value={kind.value}>
              {kind.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
          {vouchers.length === 0
            ? "Noch keine Gutscheine – lege den ersten oben an."
            : "Keine Treffer für Filter/Suche."}
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/referrals/vouchers/${item.id}`}
                      className="font-[family-name:var(--font-syne)] text-lg font-extrabold tracking-tight text-slate-900 underline-offset-2 hover:underline"
                    >
                      {item.code}
                    </Link>
                    <Badge tone={statusTone(item.status)}>
                      {statusLabel(item.status)}
                    </Badge>
                    <Badge tone="neutral">{kindLabel(item.kind)}</Badge>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.recipient_name} · {formatEuro(item.amount_eur)}
                  </p>
                  <p className="text-sm text-slate-600">
                    {item.title}
                    {item.valid_until
                      ? ` · gültig bis ${formatDateDe(item.valid_until)}`
                      : " · unbegrenzt"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {[
                      item.recipient_email,
                      item.bookings?.booking_number,
                      item.referrals?.referral_code
                        ? `Empfehlung ${item.referrals.referral_code}`
                        : null,
                      item.email_sent_at
                        ? `Mail ${formatDateDe(item.email_sent_at)}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Keine Zusatzinfos"}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/admin/print/gutschein/${item.id}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Printer className="h-4 w-4" />
                    Drucken
                  </Link>
                  <Link
                    href={`/admin/referrals/vouchers/${item.id}#email`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Mail className="h-4 w-4" />
                    Mail
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
