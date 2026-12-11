import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { EXTERNAL_LEGAL } from "@/lib/marketing/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AGB",
  description: "Allgemeine Geschäftsbedingungen der CarWo Camper-Vermietung.",
};

export default function AgbPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="Rechtliches"
        title="AGB"
        description="Die Miet-AGB von CarWo liegen auf carwo.de – dort findest du den verbindlichen Text."
        primaryHref={EXTERNAL_LEGAL.agb}
        primaryLabel="AGB auf carwo.de"
        secondaryHref="/"
        secondaryLabel="Zur Startseite"
      />
      <section className="mx-auto w-full max-w-3xl px-4 py-12 text-base leading-relaxed text-slate-700 sm:px-6">
        <p>
          Bei der öffentlichen Buchungsanfrage bestätigst du die AGB. Den
          aktuellen Vertragstext öffnest du unter{" "}
          <a
            href={EXTERNAL_LEGAL.agb}
            className="font-semibold underline-offset-2 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            carwo.de/agb
          </a>
          .
        </p>
      </section>
    </MarketingShell>
  );
}
