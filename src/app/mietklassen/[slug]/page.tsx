import { CtaBand } from "@/components/marketing/CtaBand";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import {
  getMarketingClassBySlug,
  MARKETING_CLASS_PAGES,
  marketingClassCards,
} from "@/lib/marketing/mietklassen";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return MARKETING_CLASS_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getMarketingClassBySlug(slug);
  if (!page) return { title: "Mietklasse" };
  return {
    title: `${page.title} Dresden`,
    description: page.description,
  };
}

export default async function MietklasseDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = marketingClassCards().find((item) => item.slug === slug);
  if (!page) notFound();

  return (
    <MarketingShell>
      <PageHero
        eyebrow={page.familyLabel}
        title={page.title}
        description={page.description}
        primaryHref="/buchen"
        primaryLabel="Jetzt Verfügbarkeit prüfen"
        secondaryHref="/mietklassen"
        secondaryLabel="Alle Klassen"
      />
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Modelle in dieser Klasse
        </h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          {page.headline}. Abholung und Rückgabe bei CarWo in Dresden.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {page.models.map((model) => (
            <li
              key={model.code}
              className="overflow-hidden border border-slate-200 bg-white"
            >
              <div className="flex h-40 items-center justify-center bg-[#0f172a] p-4">
                <Image
                  src={model.image}
                  alt={model.model}
                  width={260}
                  height={150}
                  className="h-full w-auto object-contain"
                />
              </div>
              <div className="space-y-1 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                  {model.code}
                </p>
                <p className="font-semibold text-slate-900">{model.model}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-slate-600">
          Weitere Infos zu{" "}
          <Link
            href="/camper-mieten-dresden"
            className="font-semibold underline-offset-2 hover:underline"
          >
            Camper mieten in Dresden
          </Link>{" "}
          und{" "}
          <Link
            href="/preise"
            className="font-semibold underline-offset-2 hover:underline"
          >
            Preisen
          </Link>
          .
        </p>
      </section>
      <CtaBand
        title={`${page.familyLabel} verfügbar?`}
        text="Prüft online den Zeitraum – wir bestätigen persönlich aus Dresden."
      />
    </MarketingShell>
  );
}
