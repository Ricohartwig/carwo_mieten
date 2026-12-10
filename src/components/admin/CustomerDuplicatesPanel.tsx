"use client";

import { mergeCustomersAction } from "@/app/admin/(panel)/customers/actions";
import type { CustomerDuplicateGroup } from "@/lib/admin/customer-duplicates";
import { Button } from "@/components/ui/Button";
import { GitMerge } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  groups: CustomerDuplicateGroup[];
};

const REASON_LABEL: Record<CustomerDuplicateGroup["reason"], string> = {
  email: "gleiche E-Mail",
  phone: "gleiches Telefon",
  "email+phone": "E-Mail und Telefon",
};

export function CustomerDuplicatesPanel({ groups }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [keepByGroup, setKeepByGroup] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const group of groups) {
      const preferred = [...group.customers].sort(
        (a, b) => b.booking_count - a.booking_count,
      )[0];
      if (preferred) initial[group.key] = preferred.id;
    }
    return initial;
  });

  if (groups.length === 0) return null;

  return (
    <section className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
      <div>
        <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
          <GitMerge className="h-4 w-4 text-amber-700" />
          Mögliche Doppelte
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Erkannt über E-Mail und/oder Telefon. Behalte einen Eintrag und führe
          die anderen zusammen (Buchungen werden umgehängt).
        </p>
      </div>

      {message ? (
        <p className="rounded-xl bg-white px-3 py-2 text-sm text-slate-800" role="status">
          {message}
        </p>
      ) : null}

      <ul className="space-y-3">
        {groups.map((group) => {
          const keepId = keepByGroup[group.key] ?? group.customers[0]?.id ?? "";
          const drops = group.customers.filter((c) => c.id !== keepId);
          return (
            <li
              key={group.key}
              className="rounded-xl border border-amber-200/80 bg-white p-3"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                {REASON_LABEL[group.reason]} · {group.matchValue}
              </p>
              <ul className="mt-2 space-y-2">
                {group.customers.map((customer) => (
                  <li key={customer.id} className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name={`keep-${group.key}`}
                        checked={keepId === customer.id}
                        onChange={() =>
                          setKeepByGroup((prev) => ({
                            ...prev,
                            [group.key]: customer.id,
                          }))
                        }
                      />
                      <span className="font-medium text-slate-900">
                        {customer.name}
                      </span>
                    </label>
                    <Link
                      href={`/admin/customers/${customer.id}`}
                      className="text-xs font-medium text-slate-500 underline-offset-2 hover:underline"
                    >
                      öffnen
                    </Link>
                    <span className="text-xs text-slate-500">
                      {[customer.email, customer.phone].filter(Boolean).join(" · ")}
                      {` · ${customer.booking_count} Buchung${customer.booking_count === 1 ? "" : "en"}`}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                {drops.map((drop) => (
                  <Button
                    key={drop.id}
                    type="button"
                    size="md"
                    disabled={pending || !keepId}
                    onClick={() => {
                      setMessage(null);
                      startTransition(async () => {
                        const result = await mergeCustomersAction(keepId, drop.id);
                        setMessage(result.success ?? result.error ?? null);
                        router.refresh();
                      });
                    }}
                  >
                    „{drop.name}“ in behaltenen einfügen
                  </Button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
