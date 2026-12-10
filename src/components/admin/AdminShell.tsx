"use client";

import { logoutAdminAction } from "@/app/admin/login/actions";
import { cn } from "@/lib/utils/cn";
import {
  Bell,
  CalendarDays,
  Camera,
  Caravan,
  ExternalLink,
  FileDown,
  Gift,
  Heart,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings2,
  Star,
  UserRound,
  Video,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  /** Wenn gesetzt: aktive Markierung über eigenen Match statt href/exact. */
  isMatch?: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/admin",
    label: "Buchungen",
    icon: LayoutDashboard,
    isMatch: (pathname) =>
      pathname === "/admin" || pathname.startsWith("/admin/bookings"),
  },
  { href: "/admin/belegungsplan", label: "Belegungsplan", icon: CalendarDays },
  { href: "/admin/customers", label: "Mieter", icon: UserRound },
  { href: "/admin/rental", label: "Katalog", icon: Settings2 },
  { href: "/admin/vehicles", label: "Fuhrpark (Fahrzeuge)", icon: Caravan },
  { href: "/admin/videos", label: "YouTube-Videothek", icon: Video },
  { href: "/admin/inquiries", label: "Kundenanfragen", icon: MessageSquare },
  { href: "/admin/feedback", label: "Bewertungen", icon: Star },
  { href: "/admin/referrals", label: "Empfehlungen", icon: Gift },
  { href: "/admin/damage-reports", label: "Schäden", icon: Camera },
  { href: "/admin/exports", label: "Exporte / PDF", icon: FileDown },
  { href: "/admin/loyalty", label: "Treue-Angebote", icon: Heart },
  { href: "/admin/impulses", label: "Reise-Impulse", icon: Bell },
  { href: "/admin/versions", label: "Versionsverlauf", icon: History },
];

function isActive(pathname: string, item: NavItem) {
  if (item.isMatch) return item.isMatch(pathname);
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AdminShell({
  children,
  newInquiryCount = 0,
  newFeedbackCount = 0,
}: {
  children: React.ReactNode;
  newInquiryCount?: number;
  newFeedbackCount?: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerBadgeCount = newInquiryCount + newFeedbackCount;

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item);
        const Icon = item.icon;
        const badgeCount =
          item.href === "/admin/inquiries"
            ? newInquiryCount
            : item.href === "/admin/feedback"
              ? newFeedbackCount
              : 0;
        const showBadge = badgeCount > 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "inline-flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
              active
                ? "bg-amber-500 text-slate-900"
                : "text-slate-300 hover:bg-white/10 hover:text-white",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{item.label}</span>
            {showBadge ? (
              <span
                className={cn(
                  "inline-flex min-h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
                  active
                    ? "bg-slate-900 text-amber-300"
                    : "bg-amber-500 text-slate-900",
                )}
                aria-label={
                  item.href === "/admin/feedback"
                    ? `${badgeCount} neues internes Feedback`
                    : `${badgeCount} neue Anfragen`
                }
              >
                {badgeCount > 99 ? "99+" : badgeCount}
              </span>
            ) : null}
          </Link>
        );
      })}

      <div className="my-3 h-px bg-white/10" />

      <Link
        href="/login"
        onClick={() => setOpen(false)}
        className="inline-flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
      >
        <ExternalLink className="h-4 w-4 shrink-0" />
        Zur Mieter-Ansicht
      </Link>

      <form action={logoutAdminAction}>
        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Abmelden
        </button>
      </form>
    </nav>
  );

  return (
    <div className="min-h-full bg-carwo-bg">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-slate-900 px-4 py-6 text-white print:hidden lg:flex">
        <div className="mb-8 px-2">
          <p className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight">
            Car<span className="text-amber-400">Wo</span>
          </p>
          <p className="mt-1 text-xs font-medium text-slate-400">Admin · Dresden</p>
        </div>
        {nav}
      </aside>

      <div className="lg:pl-64 print:pl-0">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden lg:hidden">
          <div className="flex min-h-14 items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <p className="font-[family-name:var(--font-syne)] text-xl font-extrabold">
                Car<span className="text-amber-400">Wo</span>
              </p>
              {headerBadgeCount > 0 ? (
                <span className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-slate-900">
                  {headerBadgeCount > 99 ? "99+" : headerBadgeCount}
                </span>
              ) : null}
            </div>
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200"
              aria-label={open ? "Menü schließen" : "Menü öffnen"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          {open ? (
            <div className="border-t border-slate-800 bg-slate-900 px-4 py-4 text-white">
              {nav}
            </div>
          ) : null}
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 print:max-w-none print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
