import { MarketingShell } from "@/components/marketing/MarketingShell";
import type { ReactNode } from "react";

type Props = {
  title: string;
  children: ReactNode;
};

export function LegalPage({ title, children }: Props) {
  return (
    <MarketingShell>
      <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-slate-900">
          {title}
        </h1>
        <div className="prose-carwo mt-6 space-y-4 text-base leading-relaxed text-slate-700">
          {children}
        </div>
      </article>
    </MarketingShell>
  );
}
