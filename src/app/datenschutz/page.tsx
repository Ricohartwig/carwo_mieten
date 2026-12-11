import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { EXTERNAL_LEGAL } from "@/lib/marketing/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutz",
  description: "Datenschutzhinweise zur CarWo Camper-Vermietung.",
};

export default function DatenschutzPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="Rechtliches"
        title="Datenschutz"
        description="Die aktuellen Datenschutzhinweise von CarWo findest du auf carwo.de."
        primaryHref={EXTERNAL_LEGAL.datenschutz}
        primaryLabel="Datenschutz auf carwo.de"
        secondaryHref="/"
        secondaryLabel="Zur Startseite"
      />
      <section className="mx-auto w-full max-w-3xl px-4 py-12 text-base leading-relaxed text-slate-700 sm:px-6">
        <p>
          Für Buchungsanfragen und die Mieter-App gelten die Datenschutzregeln
          von CarWo. Den vollständigen Text öffnest du unter{" "}
          <a
            href={EXTERNAL_LEGAL.datenschutz}
            className="font-semibold underline-offset-2 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            carwo.de/datenschutz
          </a>
          .
        </p>
      </section>
    </MarketingShell>
  );
}
