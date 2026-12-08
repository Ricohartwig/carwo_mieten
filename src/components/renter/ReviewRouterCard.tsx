"use client";

import {
  submitFiveStarReviewAction,
  submitInternalFeedbackAction,
  type ReviewActionState,
} from "@/app/dashboard/actions";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import type { ReviewFeedback } from "@/types/database";
import { Check, ExternalLink, Star } from "lucide-react";
import { useMemo, useState, useTransition, type FormEvent } from "react";

const GOOGLE_REVIEW_FALLBACK =
  "https://www.google.com/search?q=CarWo+Dresden+Bewertungen";

function googleReviewUrl(): string {
  const configured = process.env.NEXT_PUBLIC_CARWO_GOOGLE_REVIEW_URL?.trim();
  return configured || GOOGLE_REVIEW_FALLBACK;
}

type Props = {
  existingReview: ReviewFeedback | null;
  /** highlight = prominent auf Start; compact = Service-Tab */
  variant?: "highlight" | "compact";
  className?: string;
};

export function ReviewRouterCard({
  existingReview,
  variant = "compact",
  className,
}: Props) {
  const highlight = variant === "highlight";
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [contactRequested, setContactRequested] = useState(false);
  const [fiveStarDone, setFiveStarDone] = useState(false);
  const [internalDone, setInternalDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const googleUrl = useMemo(() => googleReviewUrl(), []);

  if (existingReview || internalDone) {
    return (
      <section
        className={cn(
          "overflow-hidden rounded-2xl border shadow-sm",
          highlight
            ? "border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-slate-50"
            : "border-slate-200 bg-white",
          className,
        )}
      >
        <div className={cn("flex items-start gap-3", highlight ? "p-5" : "p-4")}>
          <span
            className={cn(
              "inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700",
              highlight ? "h-11 w-11" : "h-10 w-10",
            )}
          >
            <Check className={highlight ? "h-5 w-5" : "h-4 w-4"} />
          </span>
          <div>
            <h2
              className={cn(
                "font-semibold text-slate-900",
                highlight
                  ? "font-[family-name:var(--font-syne)] text-lg tracking-tight"
                  : "text-sm",
              )}
            >
              Vielen Dank für deine Bewertung!
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {internalDone
                ? "Deine Rückmeldung ging direkt an unsere Teamleitung in Dresden."
                : "Deine Rückmeldung hilft dem CarWo-Team in Dresden, den Service weiter zu verbessern."}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (fiveStarDone) {
    return (
      <section
        className={cn(
          "overflow-hidden rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-50 via-white to-slate-50 shadow-sm",
          className,
        )}
      >
        <div className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-900">
              <Star className="h-5 w-5 fill-current" />
            </span>
            <div>
              <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold tracking-tight text-slate-900">
                Fantastisch!
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                5 Sterne freuen unser gesamtes Team in Dresden riesig. Hilfst du
                anderen Campern mit einer kurzen Google-Bewertung?
              </p>
            </div>
          </div>
          <a
            href={googleUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-base font-semibold text-slate-900 hover:bg-amber-400"
          >
            <ExternalLink className="h-5 w-5" />
            Jetzt direkt auf Google bewerten
          </a>
        </div>
      </section>
    );
  }

  function onSelectStar(rating: number) {
    setError(null);
    setSelectedRating(rating);

    if (rating === 5) {
      startTransition(async () => {
        const result: ReviewActionState = await submitFiveStarReviewAction();
        if (result.error) {
          setError(result.error);
          setSelectedRating(null);
          return;
        }
        setFiveStarDone(true);
      });
    }
  }

  function onSubmitFeedback(event: FormEvent) {
    event.preventDefault();
    if (!selectedRating || selectedRating >= 5) return;
    setError(null);
    startTransition(async () => {
      const result = await submitInternalFeedbackAction({
        rating: selectedRating,
        feedbackText,
        contactRequested,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setInternalDone(true);
    });
  }

  const showInternalForm =
    selectedRating != null && selectedRating >= 1 && selectedRating <= 4;

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border shadow-sm",
        highlight
          ? "border-amber-300 bg-gradient-to-br from-amber-50 via-white to-slate-50"
          : "border-slate-200 bg-white",
        className,
      )}
    >
      <div className={cn("space-y-4", highlight ? "p-5" : "p-4")}>
        <div>
          <h2
            className={cn(
              "font-semibold leading-snug text-slate-900",
              highlight
                ? "font-[family-name:var(--font-syne)] text-lg tracking-tight"
                : "text-sm",
            )}
          >
            Wie zufrieden warst du mit CarWo Dresden?
          </h2>
          <p
            className={cn(
              "mt-1 text-slate-600",
              highlight ? "text-sm" : "text-xs",
            )}
          >
            Tippe auf die Sterne – dauert nur einen Moment.
          </p>
        </div>

        <div
          className="flex items-center justify-center gap-1 sm:gap-2"
          role="group"
          aria-label="Bewertung von 1 bis 5 Sternen"
        >
          {[1, 2, 3, 4, 5].map((value) => {
            const active =
              selectedRating != null ? value <= selectedRating : false;
            return (
              <button
                key={value}
                type="button"
                disabled={isPending}
                aria-label={`${value} von 5 Sternen`}
                onClick={() => onSelectStar(value)}
                className={cn(
                  "inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl transition-colors",
                  active
                    ? "text-amber-500"
                    : "text-slate-300 hover:text-amber-400",
                  isPending && "opacity-60",
                )}
              >
                <Star
                  className={cn(
                    highlight ? "h-9 w-9" : "h-8 w-8",
                    active && "fill-current",
                  )}
                />
              </button>
            );
          })}
        </div>

        {showInternalForm ? (
          <form onSubmit={onSubmitFeedback} className="space-y-3 border-t border-slate-100 pt-4">
            <p className="text-sm leading-relaxed text-slate-700">
              Danke für deine ehrliche Einschätzung ({selectedRating} von 5
              Sternen)! Was hat dir gefehlt oder was können wir bei Fahrzeug
              &amp; Übergabe noch besser machen?
            </p>
            <label className="block">
              <span className="sr-only">Feedback-Text</span>
              <textarea
                required
                rows={4}
                value={feedbackText}
                onChange={(event) => setFeedbackText(event.target.value)}
                placeholder="Deine Hinweise an das CarWo-Team…"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-1">
              <input
                type="checkbox"
                checked={contactRequested}
                onChange={(event) => setContactRequested(event.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
              />
              <span className="text-sm font-medium text-slate-800">
                Bitte ruft mich dazu kurz an
              </span>
            </label>
            <Button
              type="submit"
              className="w-full"
              disabled={isPending || !feedbackText.trim()}
            >
              {isPending ? "Senden…" : "Feedback direkt an CarWo senden"}
            </Button>
          </form>
        ) : null}

        {error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
            {error}
          </p>
        ) : null}

        {isPending && selectedRating === 5 ? (
          <p className="text-center text-sm text-slate-500">Wird gespeichert…</p>
        ) : null}
      </div>
    </section>
  );
}
