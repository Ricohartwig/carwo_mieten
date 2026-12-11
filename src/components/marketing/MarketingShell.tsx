import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Header auf dunklem Hero (Start) oder hellen Content-Seiten */
  headerVariant?: "dark" | "light";
  /** Gesamthintergrund der Seite */
  tone?: "dark" | "light";
};

export function MarketingShell({
  children,
  headerVariant = "light",
  tone = "light",
}: Props) {
  const darkPage = tone === "dark";
  return (
    <div
      className={
        darkPage
          ? "flex min-h-full flex-1 flex-col bg-[#111827] text-white"
          : "flex min-h-full flex-1 flex-col bg-carwo-bg text-carwo-ink"
      }
    >
      <SiteHeader variant={headerVariant} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </div>
  );
}
