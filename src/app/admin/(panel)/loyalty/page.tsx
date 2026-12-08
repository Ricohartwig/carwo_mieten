import { LoyaltyOfferSettings } from "@/components/admin/LoyaltyOfferSettings";
import { listLoyaltyOffers } from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Treue-Angebote",
};

export const instant = false;

async function LoyaltySection() {
  const offers = await listLoyaltyOffers();
  return <LoyaltyOfferSettings offers={offers} />;
}

export default function AdminLoyaltyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Treue-Angebote</h1>
        <p className="mt-1 text-sm text-slate-600">
          Globale Wiederholungstäter-Boni vor Rückgabe (Europe/Berlin). Weitere
          Meldungen kannst du jederzeit ergänzen.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <LoyaltySection />
      </Suspense>
    </div>
  );
}
