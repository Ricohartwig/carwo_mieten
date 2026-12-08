"use client";

import { dismissLoyaltyOfferAction } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import type { LoyaltyOffer } from "@/types/database";
import { Gift, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function LoyaltyOfferCard({
  offer,
  className,
}: {
  offer: LoyaltyOffer;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border border-carwo-yellow bg-gradient-to-br from-carwo-yellow via-carwo-yellow to-amber-300 p-5 text-carwo-ink",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Angebot ausblenden"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            await dismissLoyaltyOfferAction(offer.id);
            setHidden(true);
            router.refresh();
          });
        }}
        className="absolute right-2 top-2 inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl text-carwo-ink/70 hover:bg-black/5"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3 pr-8">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
          <Gift className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-carwo-ink/70">
            Treue-Bonus · nächste Saison
          </p>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight">{offer.title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-carwo-ink/85">
            {offer.message}
          </p>
          <p className="mt-3 rounded-2xl bg-white/70 px-3 py-2 text-sm font-semibold">
            {offer.bonus_description}
          </p>
        </div>
      </div>

      <p className="mt-4 text-xs text-carwo-ink/65">
        Fenster: {offer.hours_before_return} Stunden vor Rückgabe · CarWo Dresden
      </p>
      <Button
        type="button"
        variant="secondary"
        className="mt-3 w-full border-carwo-ink/15 bg-white"
        disabled={pending}
        onClick={() => {
          window.location.href = "mailto:info@carwo.de?subject=Treue-Bonus%20n%C3%A4chste%20Saison";
        }}
      >
        Interesse per E-Mail melden
      </Button>
    </section>
  );
}
