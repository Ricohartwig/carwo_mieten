"use client";

import {
  submitExtensionInquiryAction,
  submitPurchaseInquiryAction,
  type InquiryActionState,
} from "@/app/dashboard/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { RenterDashboardData } from "@/lib/data/renter";
import { RENTAL_TIPS } from "@/lib/renter/tips";
import { cn } from "@/lib/utils/cn";
import {
  formatDateDe,
  formatEuro,
  inquiryStatusLabel,
  inquiryStatusTone,
  inquiryTypeLabel,
} from "@/lib/utils/format";
import type { Inquiry } from "@/types/database";
import { CalendarPlus, ChevronDown, ShoppingBag } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

type Props = {
  data: RenterDashboardData;
};

const emptyInquiryState: InquiryActionState = {};

export function TipsTab({ data }: Props) {
  const { vehicle, booking, inquiries } = data;
  const [openTipId, setOpenTipId] = useState<string | null>(RENTAL_TIPS[0]?.id ?? null);

  const purchaseInquiry = useMemo(
    () => inquiries.find((item) => item.inquiry_type === "purchase") ?? null,
    [inquiries],
  );
  const extensionInquiry = useMemo(
    () => inquiries.find((item) => item.inquiry_type === "extension") ?? null,
    [inquiries],
  );

  return (
    <div className="space-y-6 pb-4">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Tipps &amp; Kauf
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Praxis-Tipps für deine Reise, Kaufinteresse und Verlängerung – direkt an CarWo.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Vermietungstipps
        </h2>
        <div className="space-y-2">
          {RENTAL_TIPS.map((tip) => {
            const open = openTipId === tip.id;
            return (
              <div
                key={tip.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenTipId(open ? null : tip.id)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">
                      {tip.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {tip.summary}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-slate-400 transition-transform",
                      open && "rotate-180 text-amber-500",
                    )}
                  />
                </button>
                {open ? (
                  <ul className="space-y-2 border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    {tip.points.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Kaufangebot
        </h2>
        {vehicle.is_for_sale ? (
          <Card className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <CardTitle>Nach der Miete kaufen?</CardTitle>
                <CardDescription>
                  {vehicle.name} ist verkäuflich
                  {vehicle.sale_price != null
                    ? ` ab ${formatEuro(vehicle.sale_price)}`
                    : ""}
                  .
                </CardDescription>
              </div>
            </div>
            {vehicle.sale_note ? (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
                {vehicle.sale_note}
              </p>
            ) : null}
            {purchaseInquiry ? (
              <InquiryStatusCard inquiry={purchaseInquiry} />
            ) : (
              <PurchaseForm />
            )}
          </Card>
        ) : (
          <Card>
            <CardTitle>Aktuell nicht im Verkauf</CardTitle>
            <CardDescription>
              {vehicle.name} ist derzeit nicht als Kaufangebot hinterlegt. Bei
              Interesse melde dich gerne telefonisch bei CarWo.
            </CardDescription>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Mietverlängerung
        </h2>
        <Card className="space-y-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <CalendarPlus className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <CardTitle>Länger bleiben?</CardTitle>
              <CardDescription>
                Aktuelles Mietende: {formatDateDe(booking.end_date)}. Wir prüfen
                Verfügbarkeit und melden uns zurück.
              </CardDescription>
            </div>
          </div>
          {extensionInquiry ? (
            <InquiryStatusCard inquiry={extensionInquiry} />
          ) : (
            <ExtensionForm minDate={nextDayIso(booking.end_date)} />
          )}
        </Card>
      </section>
    </div>
  );
}

function InquiryStatusCard({ inquiry }: { inquiry: Inquiry }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={inquiryStatusTone(inquiry.status)}>
          {inquiryStatusLabel(inquiry.status)}
        </Badge>
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          {inquiryTypeLabel(inquiry.inquiry_type)}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-700">
        Anfrage vom {formatDateDe(inquiry.created_at.slice(0, 10))}
        {inquiry.desired_end_date
          ? ` · Wunschende ${formatDateDe(inquiry.desired_end_date)}`
          : ""}
        . CarWo meldet sich bei dir.
      </p>
    </div>
  );
}

function ContactFields({ disabled }: { disabled?: boolean }) {
  return (
    <>
      <Input
        name="customer_phone"
        type="tel"
        label="Telefon"
        placeholder="+49 …"
        autoComplete="tel"
        disabled={disabled}
      />
      <Input
        name="customer_email"
        type="email"
        label="E-Mail"
        placeholder="name@beispiel.de"
        autoComplete="email"
        disabled={disabled}
      />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Nachricht (optional)</span>
        <textarea
          name="message"
          rows={3}
          disabled={disabled}
          placeholder="Kurz dein Anliegen…"
          className="min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-50"
        />
      </label>
      <p className="text-xs text-slate-500">
        Mindestens Telefon oder E-Mail angeben.
      </p>
    </>
  );
}

function PurchaseForm() {
  const [state, formAction, isPending] = useActionState(
    submitPurchaseInquiryAction,
    emptyInquiryState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <ContactFields disabled={isPending} />
      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          role="status"
        >
          {state.success}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Senden…" : "Kaufinteresse senden"}
      </Button>
    </form>
  );
}

function ExtensionForm({ minDate }: { minDate: string }) {
  const [state, formAction, isPending] = useActionState(
    submitExtensionInquiryAction,
    emptyInquiryState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <Input
        name="desired_end_date"
        type="date"
        label="Gewünschtes neues Enddatum"
        required
        min={minDate}
        disabled={isPending}
      />
      <ContactFields disabled={isPending} />
      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          role="status"
        >
          {state.success}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Senden…" : "Verlängerung anfragen"}
      </Button>
    </form>
  );
}

function nextDayIso(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y!, m! - 1, d!);
  date.setDate(date.getDate() + 1);
  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}
