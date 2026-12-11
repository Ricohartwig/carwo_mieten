import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Preise Camper mieten Dresden",
  description:
    "Preise für Camper- und Wohnmobilmiete bei CarWo Dresden. Mietpreise in der Buchung sind brutto inkl. MwSt.",
};

export default function PreisePage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="Transparenz"
        title="Preise & Buchungsablauf"
        description="Die angezeigten Mietpreise sind brutto (inkl. 19 % MwSt.). Exacte Angebote hängen von Mietklasse, Saison und Zeitraum ab – prüft die Verfügbarkeit online."
      />
      <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-12 text-slate-700 sm:px-6">
        <div className="max-w-3xl space-y-4 text-base leading-relaxed">
          <h2 className="font-[family-name:var(--font-syne)] text-xl font-extrabold text-slate-900">
            So entsteht euer Preis
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Mietklasse und Reisedauer wählen</li>
            <li>Optionale Extras im Buchungsflow</li>
            <li>Anfrage senden – wir bestätigen mit finalem Angebot</li>
            <li>Alle Mietpreise in der App: brutto inkl. MwSt.</li>
          </ul>
          <p>
            Kaution, Kilometer und Übergabezeiten klären wir in der Bestätigung.
            Details stehen auch in den AGB.
          </p>
        </div>
      </section>
    </MarketingShell>
  );
}
