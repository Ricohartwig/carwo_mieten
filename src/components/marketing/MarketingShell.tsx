import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type MarketingShellProps = {
  children: ReactNode;
  /** Header über dunklem Hero: dark; über hellen Inhaltsseiten: light */
  headerVariant?: "dark" | "light";
};

export function MarketingShell({
  children,
  headerVariant = "light",
}: MarketingShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-carwo-bg">
      <SiteHeader variant={headerVariant} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </div>
  );
}
