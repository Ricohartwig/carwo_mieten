import { CtaBand } from "@/components/marketing/CtaBand";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { marketingClassCards } from "@/lib/marketing/mietklassen";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mietklassen Camper Dresden",
  description:
    "CarWo Mietklassen in Dresden: Kastenwagen, Alkoven, Teilintegriert, Vollintegriert und Wohnwagen – online Verfügbarkeit prüfen.",
};

export default function MietklassenPage() {
  const pages = marketingClassCards();

  return (
    <MarketingShell>
      <PageHero
        eyebrow="Fuhrpark"
        title="Unsere Mietklassen"
        description="Wählt die passende Bauform – den konkreten Camper weisen wir euch nach Verfügbarkeit zu."
        secondaryHref="/preise"
        secondaryLabel="Zu den Preisen"
      />
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page) => {
            const model = page.models[0];
            return (
              <li key={page.slug}>
                <Link
                  href={`/mietklassen/${page.slug}`}
                  className="group flex h-full flex-col overflow-hidden bg-[#0f172a] text-white transition"
                >
                  <div className="relative flex h-48 items-center justify-center bg-gradient-to-b from-slate-800 to-slate-950 p-5">
                    {model?.image ? (
                      <Image
                        src={model.image}
                        alt={page.familyLabel}
                        width={320}
                        height={180}
                        className="h-full w-auto object-contain transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-carwo-yellow">
                      {page.familyLabel}
                    </p>
                    <h2 className="text-xl font-semibold tracking-tight">
                      {page.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {page.description}
                    </p>
                    <p className="mt-auto pt-3 text-sm font-medium text-slate-200">
                      Details & mieten →
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <CtaBand />
    </MarketingShell>
  );
}
