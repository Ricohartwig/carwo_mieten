import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type MarketingShellProps = {
  children: ReactNode;
  /** Header über dunklem Hero: dark; über hellen Inhaltsseiten: light */
  headerVariant?: "dark" | "light";
  /** Gesamthintergrund der Seite */
  tone?: "dark" | "light";
};

export function MarketingShell({
  children,
  headerVariant = "light",
  tone = "light",
}: MarketingShellProps) {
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
