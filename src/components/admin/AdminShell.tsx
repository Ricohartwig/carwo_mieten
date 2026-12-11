"use client";

import { logoutAdminAction } from "@/app/admin/login/actions";
import { InspectionOverduePopup } from "@/components/admin/InspectionOverduePopup";
import type { VehicleInspectionItem } from "@/lib/admin/vehicle-inspections";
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
  Sun,
  UserRound,
  Video,
  Wrench,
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

type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    id: "betrieb",
    label: "Betrieb",
    items: [
      {
        href: "/admin/heute",
        label: "Heute",
        icon: Sun,
        exact: true,
      },
      {
        href: "/admin",
        label: "Buchungen",
        icon: LayoutDashboard,
        isMatch: (pathname) =>
          pathname === "/admin" || pathname.startsWith("/admin/bookings"),
      },
      {
        href: "/admin/belegungsplan",
        label: "Belegungsplan",
        icon: CalendarDays,
      },
      { href: "/admin/damage-reports", label: "Schäden", icon: Camera },
      { href: "/admin/werkstatt", label: "Werkstatt", icon: Wrench },
      { href: "/admin/exports", label: "Exporte", icon: FileDown },
    ],
  },
  {
    id: "kunden",
    label: "Kunden",
    items: [
      { href: "/admin/customers", label: "Mieter", icon: UserRound },
      { href: "/admin/inquiries", label: "Anfragen", icon: MessageSquare },
      { href: "/admin/feedback", label: "Bewertungen", icon: Star },
    ],
  },
  {
    id: "angebot",
    label: "Angebot",
    items: [
      { href: "/admin/rental", label: "Katalog", icon: Settings2 },
      { href: "/admin/vehicles", label: "Fuhrpark", icon: Caravan },
      { href: "/admin/videos", label: "Videos", icon: Video },
    ],
  },
  {
    id: "bindung",
    label: "Bindung",
    items: [
      { href: "/admin/referrals", label: "Empfehlungen", icon: Gift },
      { href: "/admin/loyalty", label: "Treue", icon: Heart },
      { href: "/admin/impulses", label: "Impulse", icon: Bell },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      { href: "/admin/versions", label: "Versionen", icon: History },
    ],
  },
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
  overdueInspections = [],
}: {
  children: React.ReactNode;
  newInquiryCount?: number;
  newFeedbackCount?: number;
  overdueInspections?: VehicleInspectionItem[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const overdueCount = overdueInspections.length;
  const headerBadgeCount = newInquiryCount + newFeedbackCount + overdueCount;

  const nav = (
    <nav className="flex flex-col gap-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.id}>
          <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item);
              const Icon = item.icon;
              const badgeCount =
                item.href === "/admin/inquiries"
                  ? newInquiryCount
                  : item.href === "/admin/feedback"
                    ? newFeedbackCount
                    : item.href === "/admin/werkstatt"
                      ? overdueCount
                      : 0;
              const showBadge = badgeCount > 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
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
                          : item.href === "/admin/werkstatt"
                            ? "bg-rose-500 text-white"
                            : "bg-amber-500 text-slate-900",
                      )}
                      aria-label={
                        item.href === "/admin/feedback"
                          ? `${badgeCount} neues internes Feedback`
                          : item.href === "/admin/werkstatt"
                            ? `${badgeCount} überfällige Prüfungen`
                            : `${badgeCount} neue Anfragen`
                      }
                    >
                      {badgeCount > 99 ? "99+" : badgeCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      ))}

      <div className="h-px bg-white/10" />

      <div className="flex flex-col gap-0.5">
        <Link
          href="/login"
          onClick={() => setOpen(false)}
          className="inline-flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          Mieter-Ansicht
        </Link>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="inline-flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Abmelden
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <div className="min-h-full bg-carwo-bg">
      <InspectionOverduePopup items={overdueInspections} />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col overflow-y-auto bg-slate-900 px-3 py-5 text-white print:hidden lg:flex">
        <div className="mb-6 px-2">
          <p className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight">
            Car<span className="text-amber-400">Wo</span>
          </p>
          <p className="mt-1 text-xs font-medium text-slate-400">
            Admin · Dresden
          </p>
        </div>
        {nav}
      </aside>

      <div className="lg:pl-60 print:pl-0">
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
            <div className="max-h-[80vh] overflow-y-auto border-t border-slate-800 bg-slate-900 px-3 py-4 text-white">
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
