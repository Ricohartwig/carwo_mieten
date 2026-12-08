import { FeedbackList } from "@/components/admin/FeedbackList";
import {
  getReviewFeedbackStats,
  listReviewsFeedback,
} from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Bewertungen",
};

export const instant = false;

function formatAverage(value: number | null): string {
  if (value == null) return "–";
  return `${value.toFixed(1).replace(".", ",")} ★`;
}

async function FeedbackSection() {
  const [reviews, stats] = await Promise.all([
    listReviewsFeedback(),
    getReviewFeedbackStats(),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Durchschnittsbewertung
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-semibold text-slate-900">
            {formatAverage(stats.averageRating)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            5-Sterne-Weiterleitungen zu Google
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-semibold text-slate-900">
            {stats.googleRedirectCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Internes Verbesserungs-Feedback
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-semibold text-slate-900">
            {stats.internalFeedbackCount}
          </p>
        </div>
      </div>

      <FeedbackList reviews={reviews} />
    </div>
  );
}

export default function AdminFeedbackPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Bewertungen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Google-Weiterleitungen und internes Feedback aus dem Mieter-Review-Router.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <FeedbackSection />
      </Suspense>
    </div>
  );
}
