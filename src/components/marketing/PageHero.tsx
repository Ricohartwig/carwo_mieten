import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  eyebrow?: string;
  title: string;
  description: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  children?: ReactNode;
};

function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}

function HeroLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  if (isExternal(href)) {
    return (
      <a href={href} className={className} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  primaryHref = "/buchen",
  primaryLabel = "Verfügbarkeit prüfen",
  secondaryHref,
  secondaryLabel,
  children,
}: Props) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2 max-w-3xl font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <HeroLink
            href={primaryHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-carwo-yellow px-5 text-base font-semibold text-carwo-ink shadow-lg shadow-carwo-yellow/25 transition hover:brightness-105"
          >
            {primaryLabel}
            <ArrowRight className="h-4 w-4" />
          </HeroLink>
          {secondaryHref && secondaryLabel ? (
            <HeroLink
              href={secondaryHref}
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-base font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              {secondaryLabel}
            </HeroLink>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}
