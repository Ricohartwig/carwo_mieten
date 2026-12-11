"use client";

import {
  markVoucherRedeemedAction,
  sendVoucherEmailAction,
  voidVoucherAction,
  type VoucherAdminState,
} from "@/app/admin/(panel)/referrals/vouchers/actions";
import { VoucherForm } from "@/components/admin/VoucherForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { VoucherWithRelations } from "@/lib/admin/data";
import {
  DEFAULT_VOUCHER_EMAIL_BODY,
  DEFAULT_VOUCHER_EMAIL_SUBJECT,
} from "@/lib/admin/voucher-email";
import { formatDateDe, formatEuro } from "@/lib/utils/format";
import { VOUCHER_KINDS, VOUCHER_STATUSES } from "@/types/database";
import { Mail, Printer } from "lucide-react";
import Link from "next/link";
import { useActionState, useState, useTransition } from "react";

type Props = {
  voucher: VoucherWithRelations;
  justCreated?: boolean;
};

const empty: VoucherAdminState = {};

export function VoucherDetailPanel({ voucher, justCreated = false }: Props) {
  const [flash, setFlash] = useState<string | null>(
    justCreated ? "Gutschein angelegt – jetzt drucken oder per Mail senden." : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [emailState, emailAction, emailPending] = useActionState(
    sendVoucherEmailAction.bind(null, voucher.id),
    empty,
  );

  const kindLabel =
    VOUCHER_KINDS.find((item) => item.value === voucher.kind)?.label ??
    voucher.kind;
  const statusLabel =
    VOUCHER_STATUSES.find((item) => item.value === voucher.status)?.label ??
    voucher.status;

  function redeem() {
    setError(null);
    setFlash(null);
    startTransition(async () => {
      const result = await markVoucherRedeemedAction(voucher.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      setFlash(result.success ?? "Eingelöst.");
    });
  }

  function voidVoucher() {
    if (!window.confirm("Gutschein wirklich stornieren?")) return;
    setError(null);
    setFlash(null);
    startTransition(async () => {
      const result = await voidVoucherAction(voucher.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      setFlash(result.success ?? "Storniert.");
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight text-slate-900">
                {voucher.code}
              </p>
              <Badge tone="accent">{statusLabel}</Badge>
              <Badge tone="neutral">{kindLabel}</Badge>
            </div>
            <p className="text-lg font-semibold text-slate-800">
              {formatEuro(voucher.amount_eur)} · {voucher.recipient_name}
            </p>
            <p className="text-sm text-slate-600">
              {voucher.title}
              {voucher.valid_until
                ? ` · gültig bis ${formatDateDe(voucher.valid_until)}`
                : " · unbegrenzt gültig"}
            </p>
            <p className="text-xs text-slate-500">
              {[
                voucher.created_by_email
                  ? `Angelegt von ${voucher.created_by_email}`
                  : null,
                `am ${formatDateDe(voucher.created_at)}`,
                voucher.email_sent_at
                  ? `Mail gesendet ${formatDateDe(voucher.email_sent_at)}`
                  : "Noch keine Mail",
                voucher.redeemed_at
                  ? `Eingelöst ${formatDateDe(voucher.redeemed_at)}`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {voucher.referrals ? (
              <p className="text-xs text-slate-500">
                Verknüpft mit Empfehlung {voucher.referrals.referral_code} (
                {voucher.referrals.referrer_name})
              </p>
            ) : null}
            {voucher.bookings ? (
              <p className="text-xs text-slate-500">
                Buchung {voucher.bookings.booking_number} ·{" "}
                {voucher.bookings.customer_name}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/admin/print/gutschein/${voucher.id}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white"
            >
              <Printer className="h-4 w-4" />
              A4 drucken
            </Link>
            <a
              href="#email"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800"
            >
              <Mail className="h-4 w-4" />
              Per Mail
            </a>
          </div>
        </div>

        {voucher.message ? (
          <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            {voucher.message}
          </p>
        ) : null}

        {flash || emailState.success ? (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {emailState.success ?? flash}
          </p>
        ) : null}
        {error || emailState.error ? (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {emailState.error ?? error}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {voucher.status !== "redeemed" && voucher.status !== "void" ? (
            <Button
              type="button"
              variant="primary"
              disabled={isPending}
              onClick={redeem}
            >
              Als eingelöst markieren
            </Button>
          ) : null}
          {voucher.status !== "void" ? (
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={voidVoucher}
            >
              Stornieren
            </Button>
          ) : null}
          <Link
            href="/admin/referrals/vouchers"
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800"
          >
            Zurück zur Liste
          </Link>
        </div>
      </div>

      <section
        id="email"
        className="scroll-mt-24 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
            Per E-Mail an Kunden senden
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Platzhalter: {"{name}"}, {"{code}"}, {"{amount}"}, {"{valid_until}"},{" "}
            {"{message}"}, {"{title}"}
          </p>
        </div>
        <form action={emailAction} className="space-y-4">
          <Input
            name="to"
            type="email"
            label="An"
            required
            defaultValue={voucher.recipient_email ?? ""}
            disabled={emailPending}
          />
          <Input
            name="subject"
            label="Betreff"
            defaultValue={DEFAULT_VOUCHER_EMAIL_SUBJECT}
            disabled={emailPending}
          />
          <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
            <span className="font-medium text-slate-800">Nachrichtentext</span>
            <textarea
              name="body"
              rows={10}
              defaultValue={DEFAULT_VOUCHER_EMAIL_BODY}
              disabled={emailPending}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </label>
          <Button type="submit" disabled={emailPending}>
            {emailPending ? "Senden…" : "Gutschein per Mail senden"}
          </Button>
        </form>
      </section>

      <VoucherForm mode="edit" voucher={voucher} />
    </div>
  );
}
