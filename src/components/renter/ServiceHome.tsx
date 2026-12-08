"use client";

import {
  submitExtensionInquiryAction,
  type InquiryActionState,
} from "@/app/dashboard/actions";
import { useRenterData } from "@/components/renter/RenterDataContext";
import { ServiceTab } from "@/components/renter/ServiceTab";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { RENTAL_TIPS } from "@/lib/renter/tips";
import { cn } from "@/lib/utils/cn";
import {
  formatDateDe,
  inquiryStatusLabel,
  inquiryStatusTone,
  inquiryTypeLabel,
} from "@/lib/utils/format";
import type { Inquiry } from "@/types/database";
import { CalendarPlus, ChevronDown } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

export function ServiceHome({
  initialTab,
}: {
  initialTab?: string | null;
}) {
  const data = useRenterData();
  const { booking, inquiries, review } = data;
  const [openTipId, setOpenTipId] = useState<string | null>(RENTAL_TIPS[0]?.id ?? null);

  const extensionInquiry = useMemo(
    () => inquiries.find((item) => item.inquiry_type === "extension") ?? null,
    [inquiries],
  );

  return (
    <div className="space-y-6 pb-4">
      <ServiceTab
        bookingNumber={booking.booking_number}
        category={data.vehicle.category}
        initialTab={initialTab}
        review={review}
      />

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
                className="overflow-hidden rounded-2xl border border-carwo-border bg-white"
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenTipId(open ? null : tip.id)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span>
                    <span className="block text-sm font-semibold text-carwo-ink">
                      {tip.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {tip.summary}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-slate-400 transition-transform",
                      open && "rotate-180 text-carwo-yellow",
                    )}
                  />
                </button>
                {open ? (
                  <ul className="space-y-2 border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    {tip.points.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-carwo-yellow" />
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
          Mietverlängerung
        </h2>
        <Card className="space-y-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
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
    <div className="rounded-2xl border border-carwo-border bg-slate-50 px-4 py-3">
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

function ExtensionForm({ minDate }: { minDate: string }) {
  const empty: InquiryActionState = {};
  const [state, formAction, isPending] = useActionState(
    submitExtensionInquiryAction,
    empty,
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
      <Input
        name="customer_phone"
        type="tel"
        label="Telefon"
        placeholder="+49 …"
        autoComplete="tel"
        disabled={isPending}
      />
      <Input
        name="customer_email"
        type="email"
        label="E-Mail"
        placeholder="name@beispiel.de"
        autoComplete="email"
        disabled={isPending}
      />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-carwo-ink">Nachricht (optional)</span>
        <textarea
          name="message"
          rows={3}
          disabled={isPending}
          placeholder="Kurz dein Anliegen…"
          className="min-h-24 w-full rounded-2xl border border-carwo-border bg-white px-3.5 py-2.5 text-base text-carwo-ink placeholder:text-slate-400 focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35 disabled:opacity-50"
        />
      </label>
      <p className="text-xs text-slate-500">Mindestens Telefon oder E-Mail angeben.</p>
      {state.error ? (
        <p className="rounded-2xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          className="rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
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
