import { CtaBand } from "@/components/marketing/CtaBand";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { MARKETING_FAQS } from "@/lib/marketing/faq";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ Camper mieten Dresden",
  description:
    "Häufige Fragen zur Camper-Vermietung bei CarWo Dresden: Abholung, Führerschein, Preise, Mindestmietdauer und mehr.",
};

export default function FaqPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="Hilfe"
        title="Häufige Fragen"
        description="Kurz und klar – von Abholung am Galgenberg bis Führerschein und Preisen."
        secondaryHref="/buchen"
        secondaryLabel="Verfügbarkeit prüfen"
      />
      <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <ul className="space-y-8">
          {MARKETING_FAQS.map((item) => (
            <li key={item.id} className="border-b border-slate-200 pb-8 last:border-0">
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                {item.question}
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                {item.answer}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand
        title="Noch Fragen?"
        text="Schreib uns bei der Anfrage mit – oder prüfe direkt die Verfügbarkeit."
      />
    </MarketingShell>
  );
}
