"use client";

import { redeemReferralAction } from "@/app/admin/(panel)/referrals/actions";
import { createReferralRewardVoucherAction } from "@/app/admin/(panel)/referrals/vouchers/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { ReferralWithBooking } from "@/lib/admin/data";
import { formatDateRangeDe } from "@/lib/utils/format";
import { Gift, Plus, Search } from "lucide-react";
import { useMemo, useState, useTransition } from "react";

type Props = {
  referrals: ReferralWithBooking[];
};

export function ReferralList({ referrals }: Props) {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return referrals;
    return referrals.filter((item) => {
      const booking = item.bookings;
      const haystack = [
        item.referral_code,
        item.referrer_name,
        booking?.booking_number ?? "",
        booking?.customer_name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [referrals, query]);

  function redeem(id: string) {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const result = await redeemReferralAction(id);
      if (result.error) {
        setError(result.error);
        return;
      }
      setMessage(result.success ?? "Einlösung verbucht.");
    });
  }

  function createVoucher(id: string) {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const result = await createReferralRewardVoucherAction(id);
      if (result.error) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="space-y-5">
      <label className="relative block max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Code, Name oder Buchungsnummer…"
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {message}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
          {referrals.length === 0
            ? "Noch keine Empfehlungscodes – sie entstehen automatisch beim Mieter-Login."
            : "Keine Treffer für die Suche."}
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => {
            const booking = item.bookings;
            const redeemed = item.times_redeemed > 0;
            return (
              <li
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-[family-name:var(--font-syne)] text-lg font-extrabold tracking-tight text-slate-900">
                        {item.referral_code}
                      </p>
                      <Badge tone={redeemed ? "success" : "warning"}>
                        {redeemed
                          ? `${item.times_redeemed}-mal eingelöst`
                          : "Noch offen"}
                      </Badge>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">
                      {item.referrer_name}
                    </p>
                    <p className="text-sm text-slate-600">
                      {booking
                        ? `${booking.booking_number} · ${formatDateRangeDe(booking.start_date, booking.end_date)}`
                        : "Buchung nicht gefunden"}
                    </p>
                    <p className="text-xs text-slate-500">
                      Freund-Rabatt: {item.friend_discount_eur} € · Belohnung:{" "}
                      {item.referrer_reward_text}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:items-stretch">
                    <Button
                      type="button"
                      variant="primary"
                      disabled={isPending}
                      onClick={() => redeem(item.id)}
                    >
                      <Plus className="h-4 w-4" />
                      Einlösung verbuchen (+1)
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={isPending}
                      onClick={() => createVoucher(item.id)}
                    >
                      <Gift className="h-4 w-4" />
                      50-€-Gutschein anlegen
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
