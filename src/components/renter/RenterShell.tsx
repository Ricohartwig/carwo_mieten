"use client";

import { logoutRenterAction } from "@/app/login/actions";
import { useRenterData } from "@/components/renter/RenterDataContext";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import { bookingStatusTone, formatDateRangeDe } from "@/lib/utils/format";
import { Caravan, Home, LogOut, Video, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard", label: "Start", icon: Home, exact: true },
  { href: "/dashboard/videos", label: "Videos", icon: Video },
  { href: "/dashboard/vehicle", label: "Mein Camper", icon: Caravan },
  { href: "/dashboard/service", label: "Service", icon: Wrench },
] as const;

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function RenterShell({ children }: { children: React.ReactNode }) {
  const { booking, status, vehicleRevealed } = useRenterData();
  const pathname = usePathname();
  const fullscreen = pathname.includes("/ferry-card") && vehicleRevealed;
  const protocolView = pathname.includes("/vehicle/protocol");

  if (fullscreen) {
    return <div className="min-h-full flex-1 bg-carwo-ink">{children}</div>;
  }

  if (protocolView) {
    return (
      <div className="min-h-full flex-1 bg-slate-100 print:bg-white">
        <div className="mx-auto w-full max-w-[210mm] px-3 py-4 print:max-w-none print:p-0">
          {children}
        </div>
      </div>
    );
  }

  const firstName = booking.customer_name.split(" ")[0] ?? booking.customer_name;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col pb-[calc(5.75rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-carwo-border/80 bg-white/92 backdrop-blur-md print:hidden">
        <div className="flex items-start justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <Image
                src="/carwo-icon.png"
                alt="CarWo"
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-xl"
                priority
              />
              <p className="truncate text-2xl font-extrabold tracking-tight text-carwo-ink">
                Hallo {firstName}
              </p>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <Badge tone={bookingStatusTone(status)}>{status}</Badge>
              <span className="text-xs text-slate-500">
                {formatDateRangeDe(booking.start_date, booking.end_date)}
              </span>
            </div>
          </div>
          <form action={logoutRenterAction}>
            <button
              type="submit"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-2xl text-slate-500 hover:bg-slate-100 hover:text-carwo-ink"
              aria-label="Abmelden"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </form>
        </div>
      </header>

      <main className="flex-1 px-4 pt-5">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-carwo-border bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md print:hidden"
        aria-label="Hauptnavigation"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-0.5 px-1.5 pt-1.5">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = isActive(
              pathname,
              item.href,
              "exact" in item ? item.exact : false,
            );
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-semibold transition-colors",
                  active
                    ? "bg-carwo-yellow/25 text-carwo-ink"
                    : "text-slate-500 hover:bg-slate-50 hover:text-carwo-ink",
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active ? "text-carwo-ink" : "text-slate-400",
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
