import { ArrowRight } from "lucide-react";
import Link from "next/link";

type CtaBandProps = {
  title?: string;
  text?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

export function CtaBand({
  title = "Bereit für die nächste Tour?",
  text = "Prüfe Verfügbarkeit und sende deine Anfrage – wir melden uns persönlich aus Dresden.",
  primaryHref = "/buchen",
  primaryLabel = "Verfügbarkeit prüfen",
  secondaryHref = "/standort",
  secondaryLabel = "Standort ansehen",
}: CtaBandProps) {
  return (
    <section className="bg-[#111827]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 sm:py-16 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">{text}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={primaryHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-carwo-yellow px-5 text-base font-semibold tracking-tight text-carwo-ink shadow-lg shadow-carwo-yellow/25 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carwo-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
          >
            {primaryLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
          {secondaryHref && secondaryLabel ? (
            <Link
              href={secondaryHref}
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/20 bg-white/5 px-5 text-base font-semibold tracking-tight text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carwo-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
            >
              {secondaryLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
