"use client";

import { submitPublicBookingAction, type PublicBookingState } from "@/app/buchen/actions";
import { formatEuroExact } from "@/lib/booking/pricing";
import { useActionState } from "react";

type CheckoutFormProps = {
  category: string;
  vehicleId: string;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  extrasCsv: string;
  embed: boolean;
  paymentNote: string;
  depositEur: string;
  grandTotal: number | null;
  days: number;
  vehicleLabel: string;
  stationName: string;
  startLabel: string;
  endLabel: string;
  extraLines: Array<{ name: string; lineTotal: number }>;
  baseTotal: number | null;
};

const initialState: PublicBookingState = {};

export function CheckoutForm(props: CheckoutFormProps) {
  const [state, formAction, pending] = useActionState(
    submitPublicBookingAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="category" value={props.category} />
      <input type="hidden" name="vehicle" value={props.vehicleId} />
      <input type="hidden" name="start" value={props.start} />
      <input type="hidden" name="end" value={props.end} />
      <input type="hidden" name="startTime" value={props.startTime} />
      <input type="hidden" name="endTime" value={props.endTime} />
      <input type="hidden" name="extras" value={props.extrasCsv} />
      {props.embed ? <input type="hidden" name="embed" value="1" /> : null}

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
        <h2 className="text-lg font-semibold tracking-tight text-carwo-ink">
          Ihre Vermietung
        </h2>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-base font-semibold text-carwo-ink">
              {props.vehicleLabel}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {props.startLabel} {props.startTime} → {props.endLabel}{" "}
              {props.endTime}
            </p>
            <p className="mt-1 text-xs text-slate-500">{props.stationName}</p>
          </div>
          <p className="text-sm font-semibold tabular-nums text-slate-700">
            {props.baseTotal == null
              ? "auf Anfrage"
              : formatEuroExact(props.baseTotal)}
          </p>
        </div>

        {props.extraLines.length > 0 ? (
          <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            {props.extraLines.map((line) => (
              <li
                key={line.name}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="text-slate-600">1 × {line.name}</span>
                <span className="font-medium tabular-nums text-slate-800">
                  {formatEuroExact(line.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
        <p className="text-xs text-slate-500">{props.paymentNote}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Gesamt
            </p>
            <p className="text-sm text-slate-500">{props.days} Nächte</p>
          </div>
          <p className="text-3xl font-semibold tracking-tight text-carwo-ink tabular-nums">
            {props.grandTotal == null
              ? "auf Anfrage"
              : formatEuroExact(props.grandTotal)}
          </p>
        </div>
        {props.depositEur ? (
          <p className="mt-1 text-xs text-slate-500">
            Kaution: {props.depositEur}
          </p>
        ) : null}

        <div className="mt-6 space-y-3">
          <h3 className="text-sm font-semibold text-carwo-ink">Kundendaten</h3>
          <label className="block text-xs font-medium text-slate-500">
            Name
            <input
              name="customer_name"
              required
              autoComplete="name"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-carwo-ink"
              placeholder="Vor- und Nachname"
            />
          </label>
          <label className="block text-xs font-medium text-slate-500">
            E-Mail
            <input
              name="customer_email"
              type="email"
              required
              autoComplete="email"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-carwo-ink"
              placeholder="name@beispiel.de"
            />
          </label>
          <p className="text-xs text-slate-500">
            Wir melden uns zur Bestätigung Ihrer Anfrage.
          </p>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {state.error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-carwo-yellow px-4 text-base font-semibold text-carwo-ink transition hover:brightness-105 disabled:opacity-60"
        >
          {pending ? "Sende Anfrage…" : "Anfrage absenden"}
        </button>
      </div>
    </form>
  );
}
