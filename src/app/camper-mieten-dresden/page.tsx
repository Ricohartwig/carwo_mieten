import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Camper mieten Dresden",
  description:
    "Camper und Wohnmobile mieten in Dresden bei CarWo – Verfügbarkeit prüfen, Abholung am Galgenberg 46.",
};

export default function CamperMietenDresdenPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="CarWo Dresden"
        title="Camper mieten in Dresden"
        description="Wohnmobil und Campervan direkt vor Ort am Galgenberg. Ideal für Sächsische Schweiz, Erzgebirge und Roadtrips ab Sachsen – auch für Gäste aus Leipzig, Chemnitz und Berlin."
        secondaryHref="/mietklassen"
        secondaryLabel="Mietklassen ansehen"
      />
      <section className="mx-auto w-full max-w-6xl space-y-8 px-4 py-12 sm:px-6">
        <div className="max-w-3xl space-y-4 text-base leading-relaxed text-slate-700">
          <h2 className="font-[family-name:var(--font-syne)] text-xl font-extrabold text-slate-900">
            Wohnmobilverleih mit persönlicher Übergabe
          </h2>
          <p>
            Bei CarWo mietet ihr euren Camper in Dresden ohne Umwege: Klasse
            wählen, Zeitraum prüfen, Anfrage senden. Die Übergabe findet bei
            uns in Prohlis / am Galgenberg statt – mit Einweisung und Zugang
            zur Mieter-App.
          </p>
          <p>
            Ob Wochenende oder längere Tour: Wir haben Mietklassen vom
            Campervan über Alkoven und Teilintegrierte bis zum Wohnwagen.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link
            href="/standort"
            className="font-semibold text-amber-800 underline-offset-2 hover:underline"
          >
            Standort & Anfahrt
          </Link>
          <Link
            href="/preise"
            className="font-semibold text-amber-800 underline-offset-2 hover:underline"
          >
            Preise
          </Link>
          <Link
            href="/faq"
            className="font-semibold text-amber-800 underline-offset-2 hover:underline"
          >
            FAQ
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
