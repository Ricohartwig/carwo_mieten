"use client";

import {
  quoteExtensionInquiryAction,
  submitExtensionInquiryAction,
  type InquiryActionState,
} from "@/app/dashboard/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  formatExtensionQuoteMeta,
  type ExtensionQuoteResult,
} from "@/lib/renter/extension-quote";
import { formatEuro } from "@/lib/utils/format";
import { useActionState, useEffect, useState, useTransition } from "react";

type Props = {
  minDate: string;
};

export function ExtensionInquiryForm({ minDate }: Props) {
  const empty: InquiryActionState = {};
  const [state, formAction, isPending] = useActionState(
    submitExtensionInquiryAction,
    empty,
  );
  const [desiredEndDate, setDesiredEndDate] = useState("");
  const [quote, setQuote] = useState<ExtensionQuoteResult | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quotePending, startQuote] = useTransition();

  useEffect(() => {
    if (!desiredEndDate || desiredEndDate < minDate) {
      setQuote(null);
      setQuoteError(null);
      return;
    }

    let cancelled = false;
    startQuote(async () => {
      const result = await quoteExtensionInquiryAction(desiredEndDate);
      if (cancelled) return;
      if (result.error) {
        setQuote(null);
        setQuoteError(result.error);
        return;
      }
      setQuoteError(null);
      setQuote(result.quote ?? null);
    });

    return () => {
      cancelled = true;
    };
  }, [desiredEndDate, minDate]);

  const showInstantPrice =
    quote?.available && quote.priceTotal != null && Number.isFinite(quote.priceTotal);

  return (
    <form action={formAction} className="space-y-3">
      <Input
        name="desired_end_date"
        type="date"
        label="Gewünschtes neues Enddatum"
        required
        min={minDate}
        value={desiredEndDate}
        onChange={(event) => setDesiredEndDate(event.target.value)}
        disabled={isPending}
      />

      {quotePending ? (
        <p className="text-sm text-slate-500">Verfügbarkeit und Preis werden geprüft…</p>
      ) : null}

      {quoteError ? (
        <p className="rounded-2xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {quoteError}
        </p>
      ) : null}

      {quote && !quoteError ? (
        <div
          className={
            showInstantPrice
              ? "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3"
              : quote.available
                ? "rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                : "rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3"
          }
        >
          {showInstantPrice ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800">
                Sofortpreis
              </p>
              <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-semibold text-carwo-ink">
                {formatEuro(quote.priceTotal)}
              </p>
              <p className="mt-1 text-sm text-emerald-900">
                {quote.nights === 1 ? "1 Nacht" : `${quote.nights} Nächte`}
                {quote.dailyAverage != null
                  ? ` · ca. ${formatEuro(quote.dailyAverage)} / Nacht`
                  : ""}
                {quote.seasonal ? " · Saisontarif" : ""}
              </p>
              <p className="mt-2 text-xs text-emerald-800">
                Zeitraum ist frei – die Verlängerung bleibt eine Anfrage und muss von
                CarWo bestätigt werden.
              </p>
            </>
          ) : (
            <p className="text-sm text-slate-800">{formatExtensionQuoteMeta(quote)}</p>
          )}
        </div>
      ) : null}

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
      <p className="text-xs text-slate-500">
        Mindestens Telefon oder E-Mail angeben. Keine automatische Buchung – CarWo
        bestätigt jede Verlängerung.
      </p>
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
