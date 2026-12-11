import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { MARKETING_CONTACT } from "@/lib/marketing/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum CarWo Camper Vermietung Dresden.",
};

export default function ImpressumPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="Rechtliches"
        title="Impressum"
        description="Angaben gemäß § 5 TMG – Stub mit Kontaktdaten. Ausführliche Rechtstexte folgen bzw. auf carwo.de."
        primaryHref="/"
        primaryLabel="Zur Startseite"
        secondaryHref={undefined}
        secondaryLabel={undefined}
      />
      <section className="mx-auto w-full max-w-3xl space-y-4 px-4 py-12 text-base leading-relaxed text-slate-700 sm:px-6">
        <p>
          <strong>CarWo</strong>
          <br />
          {MARKETING_CONTACT.addressLine1}
          <br />
          {MARKETING_CONTACT.addressLine2}
        </p>
        <p>
          E-Mail:{" "}
          <a
            href={`mailto:${MARKETING_CONTACT.email}`}
            className="font-semibold underline-offset-2 hover:underline"
          >
            {MARKETING_CONTACT.email}
          </a>
          <br />
          Telefon:{" "}
          <a
            href={`tel:${MARKETING_CONTACT.phoneTel}`}
            className="font-semibold underline-offset-2 hover:underline"
          >
            {MARKETING_CONTACT.phoneDisplay}
          </a>
        </p>
        <p className="text-sm text-slate-500">
          Hinweis: Diese Seite ist ein vorläufiger Stub. Vollständige
          Impressumsangaben werden ergänzt.
        </p>
      </section>
    </MarketingShell>
  );
}
