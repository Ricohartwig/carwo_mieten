"use client";

import { cn } from "@/lib/utils/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  {
    href: "/admin/heute",
    label: "Heute",
    match: (pathname: string) => pathname === "/admin/heute",
  },
  {
    href: "/admin",
    label: "Cockpit",
    match: (pathname: string) => pathname === "/admin",
  },
  {
    href: "/admin/bookings",
    label: "Übersicht",
    match: (pathname: string) =>
      pathname === "/admin/bookings" ||
      pathname.startsWith("/admin/bookings?"),
  },
] as const;

export function BookingsSubNav() {
  const pathname = usePathname();

  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {TABS.map((tab) => {
        const active = tab.match(pathname);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center rounded-xl border px-4 text-sm font-semibold",
              active
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
