"use client";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { buildWhatsAppReferralUrl } from "@/lib/utils/referral-code";
import type { Referral } from "@/types/database";
import { Check, Copy, Gift, MessageCircle } from "lucide-react";
import { useState } from "react";

type Props = {
  referral: Referral;
  /** compact = Tipps-Tab-Vorschau; highlight = prominente Start-Karte */
  variant?: "compact" | "highlight";
  className?: string;
};

export function ReferralCard({
  referral,
  variant = "compact",
  className,
}: Props) {
  const [copied, setCopied] = useState(false);
  const code = referral.referral_code;
  const whatsappUrl = buildWhatsAppReferralUrl(code);
  const highlight = variant === "highlight";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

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
      <div className={cn("space-y-3", highlight ? "p-5" : "p-4")}>
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "inline-flex shrink-0 items-center justify-center rounded-xl",
              highlight
                ? "h-11 w-11 bg-amber-500 text-slate-900"
                : "h-10 w-10 bg-amber-50 text-amber-600",
            )}
          >
            <Gift className={highlight ? "h-5 w-5" : "h-4 w-4"} />
          </span>
          <div className="min-w-0">
            <h2
              className={cn(
                "font-semibold leading-snug text-slate-900",
                highlight
                  ? "font-[family-name:var(--font-syne)] text-lg tracking-tight"
                  : "text-sm",
              )}
            >
              Begeistert vom Camper-Urlaub? Empfiehl uns weiter!
            </h2>
            <p
              className={cn(
                "mt-1 text-slate-600",
                highlight ? "text-sm leading-relaxed" : "text-xs leading-relaxed",
              )}
            >
              Freunde erhalten{" "}
              <span className="font-semibold text-slate-900">50 € Rabatt</span>{" "}
              bei ihrer nächsten Buchung auf{" "}
              <span className="font-semibold text-slate-900">carwo.de</span> mit
              deinem Code – und du erhältst einen{" "}
              <span className="font-semibold text-slate-900">
                50 € Gutschein
              </span>{" "}
              für deine nächste Miete bei CarWo Dresden.
            </p>
          </div>
        </div>

        <div
          className={cn(
            "rounded-xl border border-dashed px-3 py-3 text-center",
            highlight
              ? "border-amber-400 bg-white"
              : "border-slate-300 bg-slate-50",
          )}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Dein persönlicher Code
          </p>
          <p
            className={cn(
              "mt-1 font-[family-name:var(--font-syne)] font-extrabold tracking-tight text-slate-900",
              highlight ? "text-2xl" : "text-xl",
            )}
          >
            {code}
          </p>
        </div>

        <div className={cn("grid gap-2", highlight ? "sm:grid-cols-2" : "")}>
          <Button
            type="button"
            variant={highlight ? "primary" : "secondary"}
            className="w-full"
            onClick={handleCopy}
            aria-label="Empfehlungscode kopieren"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Kopiert!" : "Code kopieren"}
          </Button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
              highlight
                ? "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 focus-visible:ring-slate-400"
                : "bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:ring-emerald-500",
            )}
          >
            <MessageCircle className="h-4 w-4" />
            Per WhatsApp an Freunde senden
          </a>
        </div>
      </div>
    </section>
  );
}
