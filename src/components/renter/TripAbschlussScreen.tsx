"use client";

import { ReferralCard } from "@/components/renter/ReferralCard";
import { ReviewRouterCard } from "@/components/renter/ReviewRouterCard";
import { useRenterData } from "@/components/renter/RenterDataContext";
import { Badge } from "@/components/ui/Badge";
import { DAMAGE_REPORT_STATUSES } from "@/types/database";
import { formatDateDe, formatEuro } from "@/lib/utils/format";
import { CheckCircle2, Flag, MessageSquare, Wrench } from "lucide-react";
import Link from "next/link";

function damageStatusLabel(status: string): string {
  return (
    DAMAGE_REPORT_STATUSES.find((item) => item.value === status)?.label ?? status
  );
}

/**
 * Klarer Abschluss nach Mietende: Bewertung + offene Restpunkte.
 * Wird auf dem Start-Home gezeigt, sobald die Reise beendet ist.
 */
export function TripAbschlussScreen() {
  const {
    booking,
    vehicle,
    review,
    referral,
    damageReports,
    depositEur,
    depositPaid,
    inquiries,
  } = useRenterData();

  const openDamages = damageReports.filter(
    (report) => report.status !== "geschlossen",
  );
  const openExtension = inquiries.find(
    (item) =>
      item.inquiry_type === "extension" && item.status !== "erledigt",
  );
  const openPurchase = inquiries.find(
    (item) => item.inquiry_type === "purchase" && item.status !== "erledigt",
  );
  const depositOpen = depositEur != null && depositEur > 0 && !depositPaid;

  const restItems: Array<{
    key: string;
    title: string;
    detail: string;
    href?: string;
    tone: "warning" | "accent" | "neutral";
  }> = [];

  for (const report of openDamages) {
    restItems.push({
      key: `damage-${report.id}`,
      title: "Offener Schaden",
      detail: `${damageStatusLabel(report.status)} · ${report.note.slice(0, 80)}${
        report.note.length > 80 ? "…" : ""
      }`,
      href: "/dashboard/service?tab=werkstatt",
      tone: "warning",
    });
  }

  if (openExtension) {
    restItems.push({
      key: `ext-${openExtension.id}`,
      title: "Verlängerungsanfrage offen",
      detail: openExtension.desired_end_date
        ? `Wunschende ${formatDateDe(openExtension.desired_end_date)}${
            openExtension.calculated_cashback != null
              ? ` · Sofortpreis ${formatEuro(openExtension.calculated_cashback)}`
              : ""
          }`
        : "CarWo meldet sich zur Bestätigung.",
      href: "/dashboard/service?tab=angebote",
      tone: "accent",
    });
  }

  if (openPurchase) {
    restItems.push({
      key: `buy-${openPurchase.id}`,
      title: "Kauf-/Rückrufanfrage offen",
      detail: "Unser Verkaufsteam meldet sich bei dir.",
      href: "/dashboard/service?tab=angebote",
      tone: "accent",
    });
  }

  if (depositOpen) {
    restItems.push({
      key: "deposit",
      title: "Kaution",
      detail: `${formatEuro(depositEur)} – Rückgabe klärt CarWo nach der Rücknahme.`,
      tone: "neutral",
    });
  }

  const everythingClear = Boolean(review) && restItems.length === 0;

  return (
    <section className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-carwo-border bg-gradient-to-br from-slate-900 via-slate-800 to-carwo-ink px-5 py-6 text-white">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-carwo-yellow text-carwo-ink">
            <Flag className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
              Nach der Reise
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
              {everythingClear ? "Alles erledigt – danke!" : "Reiseabschluss"}
            </h1>
            <p className="mt-2 text-sm text-white/80">
              {formatDateDe(booking.start_date)} – {formatDateDe(booking.end_date)}
              {" · "}
              {vehicle.name}
            </p>
            {!everythingClear ? (
              <p className="mt-2 text-sm text-white/75">
                Noch ein paar Punkte zum Abschluss: Bewertung und was noch offen
                ist.
              </p>
            ) : (
              <p className="mt-2 text-sm text-white/75">
                Bewertung da, keine offenen Punkte. Schön, dass du mit CarWo unterwegs
                warst.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Bewertung
        </h2>
        <ReviewRouterCard existingReview={review} variant="highlight" />
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Rest
        </h2>
        {restItems.length === 0 ? (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <p className="text-sm font-semibold text-emerald-900">
                Keine offenen Punkte
              </p>
              <p className="mt-0.5 text-sm text-emerald-800">
                Schäden und Anfragen sind erledigt bzw. nicht vorhanden.
              </p>
            </div>
          </div>
        ) : (
          <ul className="space-y-2">
            {restItems.map((item) => {
              const inner = (
                <div className="flex items-start gap-3 rounded-2xl border border-carwo-border bg-white px-4 py-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    {item.key.startsWith("damage") ? (
                      <Wrench className="h-4 w-4" />
                    ) : (
                      <MessageSquare className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-carwo-ink">
                        {item.title}
                      </p>
                      <Badge tone={item.tone}>Offen</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{item.detail}</p>
                    {item.href ? (
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        Tippen zum Öffnen
                      </p>
                    ) : null}
                  </div>
                </div>
              );

              return (
                <li key={item.key}>
                  {item.href ? (
                    <Link href={item.href} className="block">
                      {inner}
                    </Link>
                  ) : (
                    inner
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {referral ? (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
            Freunde empfehlen
          </h2>
          <ReferralCard referral={referral} variant="highlight" />
        </div>
      ) : null}
    </section>
  );
}

/** true ab Mietende (Kalendertag) oder dokumentierter Rücknahme. */
export function isTripEndedForAbschluss(params: {
  endDate: string;
  returnedAt?: string | null;
  today?: string;
}): boolean {
  if (params.returnedAt) return true;
  const today =
    params.today ??
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Berlin",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  return params.endDate <= today;
}
