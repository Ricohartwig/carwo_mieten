"use client";

import { markReviewFeedbackProcessedAction } from "@/app/admin/(panel)/feedback/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { ReviewFeedbackWithRelations } from "@/lib/admin/data";
import { formatDateDe } from "@/lib/utils/format";
import { Phone, Star } from "lucide-react";
import { useState, useTransition } from "react";

type Props = {
  reviews: ReviewFeedbackWithRelations[];
};

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} von 5 Sternen`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`h-4 w-4 ${
            value <= rating
              ? "fill-amber-500 text-amber-500"
              : "text-slate-300"
          }`}
        />
      ))}
    </span>
  );
}

export function FeedbackList({ reviews }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function markProcessed(id: string) {
    setError(null);
    startTransition(async () => {
      const result = await markReviewFeedbackProcessedAction(id);
      if (result.error) setError(result.error);
    });
  }

  if (reviews.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center">
        <p className="text-sm font-semibold text-slate-800">Noch keine Bewertungen</p>
        <p className="mt-1 text-sm text-slate-500">
          Sobald Mieter den Review-Router nutzen, erscheinen die Einträge hier.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </p>
      ) : null}

      <ul className="space-y-3">
        {reviews.map((review) => {
          const booking = review.bookings;
          const vehicle = review.vehicles;
          const isGoogle = review.redirected_to_google || review.rating === 5;
          return (
            <li
              key={review.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars rating={review.rating} />
                    <Badge tone={isGoogle ? "accent" : "neutral"}>
                      {isGoogle ? "Google-Weiterleitung" : "Internes Feedback"}
                    </Badge>
                    <Badge
                      tone={review.status === "neu" ? "accent" : "success"}
                    >
                      {review.status === "neu" ? "Neu" : "Bearbeitet"}
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {formatDateDe(review.created_at.slice(0, 10))}
                    </span>
                  </div>
                  <div>
                    <p className="text-base font-semibold text-slate-900">
                      {booking?.customer_name ?? "Unbekannter Mieter"}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {booking?.booking_number ?? "–"}
                      {vehicle
                        ? ` · ${vehicle.name}${
                            vehicle.internal_number
                              ? ` (${vehicle.internal_number})`
                              : ""
                          }`
                        : ""}
                    </p>
                  </div>
                  {review.feedback_text ? (
                    <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                      {review.feedback_text}
                    </p>
                  ) : null}
                  {review.contact_requested ? (
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800">
                      <Phone className="h-4 w-4" />
                      Rückruf gewünscht
                    </p>
                  ) : null}
                </div>

                {review.status === "neu" ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    disabled={isPending}
                    onClick={() => markProcessed(review.id)}
                  >
                    Als bearbeitet markieren
                  </Button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
