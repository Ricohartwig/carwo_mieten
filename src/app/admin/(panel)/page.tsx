import { BookingsSubNav } from "@/components/admin/BookingsSubNav";
import { DashboardOpsSections } from "@/components/admin/DashboardOpsSections";
import { Card } from "@/components/ui/Card";
import {
  getAdminKpis,
  listOpenDamageReports,
  listTodaysDepartures,
  listTodaysReturns,
} from "@/lib/admin/data";
import {
  Caravan,
  ClipboardList,
  CalendarClock,
  MessageSquare,
  Video,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Buchungen",
};

export const instant = false;

function KpiSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
        />
      ))}
    </div>
  );
}

async function KpiGrid() {
  const kpis = await getAdminKpis();

  const cards = [
    {
      label: "Aktive heute",
      value: kpis.activeBookings,
      href: "/admin/bookings",
      icon: ClipboardList,
    },
    {
      label: "Übergaben heute",
      value: kpis.handoversToday,
      href: "/admin/bookings",
      icon: CalendarClock,
      highlight: kpis.handoversToday > 0,
      hint:
        kpis.handoversUpcoming > 0
          ? `${kpis.handoversUpcoming} später geplant`
          : undefined,
    },
    {
      label: "Übergaben geplant",
      value: kpis.handoversUpcoming,
      href: "/admin/bookings",
      icon: CalendarClock,
      hint:
        kpis.handoversToday > 0
          ? `${kpis.handoversToday} heute`
          : undefined,
    },
    {
      label: "Offene Anfragen",
      value: kpis.openInquiries,
      href: "/admin/inquiries",
      icon: MessageSquare,
      highlight: kpis.newInquiries > 0,
      hint:
        kpis.newInquiries > 0
          ? `${kpis.newInquiries} neu`
          : undefined,
    },
    {
      label: "Fuhrpark gesamt",
      value: kpis.vehicleCount,
      href: "/admin/vehicles",
      icon: Caravan,
    },
    {
      label: "Hinterlegte Videos",
      value: kpis.videoCount,
      href: "/admin/videos",
      icon: Video,
    },
  ];

  return (
    <>
      {!kpis.configured ? (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Supabase-Umgebungsvariablen fehlen – Kennzahlen und Buchungen zeigen
          leere Werte. Bitte `.env.local` bzw. Vercel-Env setzen.
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="block">
              <Card
                className={`h-full transition-colors hover:border-amber-300 ${
                  card.highlight ? "border-amber-300 ring-1 ring-amber-200" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{card.label}</p>
                    <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold tracking-tight">
                      {card.value}
                    </p>
                    {card.hint ? (
                      <p className="mt-1 text-xs font-semibold text-amber-700">
                        {card.hint}
                      </p>
                    ) : null}
                  </div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
                    <Icon className="h-5 w-5" />
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}

async function OpsSection() {
  const [openDamages, todaysDepartures, todaysReturns] = await Promise.all([
    listOpenDamageReports(),
    listTodaysDepartures(),
    listTodaysReturns(),
  ]);
  return (
    <DashboardOpsSections
      openDamages={openDamages}
      todaysDepartures={todaysDepartures}
      todaysReturns={todaysReturns}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Buchungen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kennzahlen und Schnellzugriff. Für den Vor-Ort-Betrieb:{" "}
          <Link
            href="/admin/heute"
            className="font-semibold text-slate-900 underline-offset-2 hover:underline"
          >
            Heute-Cockpit
          </Link>
          .
        </p>
      </div>

      <BookingsSubNav />

      <Suspense fallback={<KpiSkeleton />}>
        <KpiGrid />
      </Suspense>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <OpsSection />
      </Suspense>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-6 text-center">
        <p className="text-sm text-slate-600">
          Alle Vermietungen mit Sortierung und Filtern findest du in der
          Übersicht.
        </p>
        <Link
          href="/admin/bookings"
          className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
        >
          Zur Buchungsübersicht
        </Link>
      </div>
    </div>
  );
}
