import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Standort Camper Abholung Dresden",
  description:
    "CarWo Standort Am Galgenberg 46, 01257 Dresden – Abholung und Rückgabe eures Mietcampers.",
};

export default function StandortPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="CarWo Dresden"
        title="Standort & Anfahrt"
        description="Übergabe und Rückgabe am Galgenberg 46 in 01257 Dresden. Gut erreichbar aus dem Dresdner Süden sowie aus Leipzig, Chemnitz und Berlin."
        primaryHref="/buchen"
        primaryLabel="Jetzt Verfügbarkeit prüfen"
      />
      <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="space-y-4 text-base leading-relaxed text-slate-700">
          <h2 className="font-[family-name:var(--font-syne)] text-xl font-extrabold text-slate-900">
            Adresse
          </h2>
          <p>
            CarWo
            <br />
            Am Galgenberg 46
            <br />
            01257 Dresden
          </p>
          <p>
            Bitte erscheint zur vereinbarten Übergabezeit. Parken und Details
            zur Anfahrt teilen wir mit der Buchungsbestätigung.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
          <Image
            src="/karte-standort.png"
            alt="Karte Standort CarWo Dresden Am Galgenberg"
            width={900}
            height={600}
            className="h-auto w-full object-cover"
          />
        </div>
      </section>
    </MarketingShell>
  );
}
