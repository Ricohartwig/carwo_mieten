"use client";

import { submitPublicBookingAction, type PublicBookingState } from "@/app/buchen/actions";
import { formatEuroExact } from "@/lib/booking/pricing";
import { useActionState } from "react";

type CheckoutFormProps = {
  category: string;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  extrasCsv: string;
  embed: boolean;
  paymentNote: string;
  depositEur: string;
  handoverFee?: number;
  grandTotal: number | null;
  days: number;
  categoryLabel: string;
  stationName: string;
  startLabel: string;
  endLabel: string;
  extraLines: Array<{ name: string; lineTotal: number }>;
  baseTotal: number | null;
};

const initialState: PublicBookingState = {};

const fieldClass =
  "carwo-datetime-field mt-1.5 w-full border px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400";

export function CheckoutForm(props: CheckoutFormProps) {
  const [state, formAction, pending] = useActionState(
    submitPublicBookingAction,
    initialState,
  );

  return (
    <form action={formAction} className="carwo-rise space-y-8">
      <input type="hidden" name="category" value={props.category} />
      <input type="hidden" name="start" value={props.start} />
      <input type="hidden" name="end" value={props.end} />
      <input type="hidden" name="startTime" value={props.startTime} />
      <input type="hidden" name="endTime" value={props.endTime} />
      <input type="hidden" name="extras" value={props.extrasCsv} />
      {props.embed ? <input type="hidden" name="embed" value="1" /> : null}

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
          Fast geschafft
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Deine Anfrage
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Kurz prüfen und absenden – wir weisen automatisch den nächsten freien
          Camper der Klasse zu.
        </p>
      </div>

      <div className="border-y border-white/10 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-base font-semibold text-white">
              {props.categoryLabel}
              <span className="ml-2 text-sm font-normal text-slate-400">
                {props.category}
              </span>
            </p>
            <p className="mt-1 text-sm text-slate-300">
              {props.startLabel} {props.startTime} → {props.endLabel}{" "}
              {props.endTime}
            </p>
            <p className="mt-1 text-xs text-slate-500">{props.stationName}</p>
          </div>
          <p className="text-sm font-semibold tabular-nums text-slate-200">
            {props.baseTotal == null
              ? "auf Anfrage"
              : formatEuroExact(props.baseTotal)}
          </p>
        </div>

        {(props.handoverFee ?? 0) > 0 || props.extraLines.length > 0 ? (
          <ul className="mt-4 space-y-2 border-t border-white/10 pt-4">
            {(props.handoverFee ?? 0) > 0 ? (
              <li className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-300">Übergabepauschale</span>
                <span className="font-medium tabular-nums text-slate-100">
                  {formatEuroExact(props.handoverFee)}
                </span>
              </li>
            ) : null}
            {props.extraLines.map((line) => (
              <li
                key={line.name}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="text-slate-300">1 × {line.name}</span>
                <span className="font-medium tabular-nums text-slate-100">
                  {formatEuroExact(line.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div>
        <p className="text-xs text-slate-400">{props.paymentNote}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Gesamt
            </p>
            <p className="mt-1 text-sm text-slate-400">{props.days} Nächte</p>
          </div>
          <p className="text-3xl font-semibold tracking-tight text-white tabular-nums">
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

        <div className="mt-8 space-y-3">
          <h2 className="text-sm font-semibold text-white">Deine Kontaktdaten</h2>
          <label className="block text-xs font-medium text-slate-400">
            Name
            <input
              name="customer_name"
              required
              autoComplete="name"
              className={fieldClass}
              placeholder="Vor- und Nachname"
            />
          </label>
          <label className="block text-xs font-medium text-slate-400">
            E-Mail
            <input
              name="customer_email"
              type="email"
              required
              autoComplete="email"
              className={fieldClass}
              placeholder="name@beispiel.de"
            />
          </label>
          <label className="block text-xs font-medium text-slate-400">
            Telefon
            <input
              name="customer_phone"
              type="tel"
              required
              autoComplete="tel"
              inputMode="tel"
              className={fieldClass}
              placeholder="+49 351 … oder 0170 …"
            />
          </label>
          <p className="text-xs text-slate-500">
            Wir melden uns per Telefon oder E-Mail zur Bestätigung deiner
            Anfrage.
          </p>

          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              name="accept_legal"
              value="1"
              required
              className="mt-1 size-4 shrink-0 accent-carwo-yellow"
            />
            <span>
              Ich habe die{" "}
              <a
                href="https://carwo.de/agb"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-carwo-yellow underline-offset-2 hover:underline"
              >
                AGB
              </a>{" "}
              und die{" "}
              <a
                href="https://carwo.de/datenschutz"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-carwo-yellow underline-offset-2 hover:underline"
              >
                Datenschutzerklärung
              </a>{" "}
              gelesen und stimme zu.
            </span>
          </label>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="mt-4 border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100"
          >
            {state.error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center bg-carwo-yellow px-4 text-base font-semibold text-carwo-ink transition hover:brightness-105 disabled:opacity-60"
        >
          {pending ? "Sende Anfrage…" : "Anfrage absenden"}
        </button>
      </div>
    </form>
  );
}
