"use client";

import {
  createVoucherAction,
  updateVoucherAction,
  type VoucherAdminState,
} from "@/app/admin/(panel)/referrals/vouchers/actions";
import {
  CustomerPicker,
  type CustomerPickerValue,
} from "@/components/admin/CustomerPicker";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { VoucherWithRelations } from "@/lib/admin/data";
import { VOUCHER_KINDS, VOUCHER_STATUSES } from "@/types/database";
import { useActionState, useState } from "react";

const empty: VoucherAdminState = {};

type Prefill = {
  recipient_name?: string;
  recipient_email?: string | null;
  recipient_phone?: string | null;
  customer_id?: string | null;
  booking_id?: string | null;
  referral_id?: string | null;
  kind?: string;
  amount_eur?: number;
  title?: string;
  message?: string | null;
  notes?: string | null;
  customer?: CustomerPickerValue | null;
};

type Props = {
  mode: "create" | "edit";
  voucher?: VoucherWithRelations | null;
  prefill?: Prefill;
};

export function VoucherForm({ mode, voucher = null, prefill }: Props) {
  const boundUpdate = voucher
    ? updateVoucherAction.bind(null, voucher.id)
    : null;
  const [state, formAction, isPending] = useActionState(
    mode === "edit" && boundUpdate ? boundUpdate : createVoucherAction,
    empty,
  );

  const initialCustomer: CustomerPickerValue | null =
    prefill?.customer ??
    (voucher?.customers
      ? {
          id: voucher.customers.id,
          name: voucher.customers.name,
          email: voucher.customers.email,
          phone: voucher.customers.phone,
          street: null,
          house_number: null,
          postal_code: null,
          city: null,
        }
      : null);

  const [recipientName, setRecipientName] = useState(
    voucher?.recipient_name ?? prefill?.recipient_name ?? "",
  );
  const [recipientEmail, setRecipientEmail] = useState(
    voucher?.recipient_email ?? prefill?.recipient_email ?? "",
  );
  const [recipientPhone, setRecipientPhone] = useState(
    voucher?.recipient_phone ?? prefill?.recipient_phone ?? "",
  );

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
          {mode === "create" ? "Neuen Gutschein anlegen" : "Gutschein bearbeiten"}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Direkt für Kunden ausstellen – später drucken (A4) oder per E-Mail
          senden.
        </p>
      </div>

      <CustomerPicker
        initialCustomer={initialCustomer}
        createHref={null}
        onSelect={(customer) => {
          if (!customer) return;
          setRecipientName(customer.name);
          if (customer.email) setRecipientEmail(customer.email);
          if (customer.phone) setRecipientPhone(customer.phone);
        }}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="recipient_name"
          label="Empfängername"
          required
          value={recipientName}
          onChange={(event) => setRecipientName(event.target.value)}
          disabled={isPending}
        />
        <Input
          name="recipient_email"
          type="email"
          label="E-Mail"
          value={recipientEmail}
          onChange={(event) => setRecipientEmail(event.target.value)}
          disabled={isPending}
          hint="Für Versand per Mail"
        />
        <Input
          name="recipient_phone"
          label="Telefon"
          value={recipientPhone}
          onChange={(event) => setRecipientPhone(event.target.value)}
          disabled={isPending}
        />
        <label className="flex w-full flex-col gap-1.5 text-[15px] text-slate-700">
          <span className="font-medium text-carwo-ink">Art</span>
          <select
            name="kind"
            defaultValue={
              voucher?.kind ?? prefill?.kind ?? "goodwill"
            }
            disabled={isPending}
            className="min-h-12 w-full rounded-2xl border border-carwo-border bg-white px-4 text-base text-carwo-ink focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35"
          >
            {VOUCHER_KINDS.map((kind) => (
              <option key={kind.value} value={kind.value}>
                {kind.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="amount_eur"
          type="number"
          min={0}
          step="0.01"
          label="Betrag (€)"
          required
          defaultValue={
            voucher?.amount_eur ?? prefill?.amount_eur ?? 50
          }
          disabled={isPending}
        />
        <Input
          name="valid_until"
          type="date"
          label="Gültig bis"
          defaultValue={voucher?.valid_until ?? ""}
          disabled={isPending}
          hint="Leer = unbegrenzt"
        />
        <Input
          name="title"
          label="Titel auf dem Gutschein"
          defaultValue={
            voucher?.title ?? prefill?.title ?? "CarWo Gutschein"
          }
          required
          disabled={isPending}
        />
        <label className="flex w-full flex-col gap-1.5 text-[15px] text-slate-700">
          <span className="font-medium text-carwo-ink">Status</span>
          <select
            name="status"
            defaultValue={voucher?.status ?? "issued"}
            disabled={isPending}
            className="min-h-12 w-full rounded-2xl border border-carwo-border bg-white px-4 text-base text-carwo-ink focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35"
          >
            {VOUCHER_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">
          Persönliche Nachricht (Druck & Mail)
        </span>
        <textarea
          name="message"
          rows={3}
          defaultValue={voucher?.message ?? prefill?.message ?? ""}
          disabled={isPending}
          placeholder="z. B. Danke für deine Empfehlung – bis zur nächsten Tour!"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Interne Notiz</span>
        <textarea
          name="notes"
          rows={2}
          defaultValue={voucher?.notes ?? prefill?.notes ?? ""}
          disabled={isPending}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      {mode === "create" ? (
        <Input
          name="custom_code"
          label="Eigener Code (optional)"
          placeholder="CARWO-G-…"
          disabled={isPending}
          hint="Leer lassen = automatisch generieren"
        />
      ) : null}

      <input
        type="hidden"
        name="booking_id"
        value={voucher?.booking_id ?? prefill?.booking_id ?? ""}
      />
      <input
        type="hidden"
        name="referral_id"
        value={voucher?.referral_id ?? prefill?.referral_id ?? ""}
      />

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {state.success}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending
          ? "Speichern…"
          : mode === "create"
            ? "Gutschein anlegen"
            : "Änderungen speichern"}
      </Button>
    </form>
  );
}
