import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { getAdminKpis } from "@/lib/admin/data";
import { Caravan, ClipboardList, MessageSquare, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Vermietungen",
};

export const instant = false;

function KpiSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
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
      label: "Fahrzeuge",
      value: kpis.vehicleCount,
      href: "/admin/vehicles",
      icon: Caravan,
    },
    {
      label: "Videos",
      value: kpis.videoCount,
      href: "/admin/videos",
      icon: Video,
    },
    {
      label: "Aktive Vermietungen",
      value: kpis.activeBookings,
      href: "/admin",
      icon: ClipboardList,
    },
    {
      label: "Offene Anfragen",
      value: kpis.openInquiries,
      href: "/admin/inquiries",
      icon: MessageSquare,
    },
  ];

  return (
    <>
      {!kpis.configured ? (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Supabase-Umgebungsvariablen fehlen – Kennzahlen zeigen 0. Bitte
          `.env.local` bzw. Vercel-Env setzen.
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="block">
              <Card className="h-full transition-colors hover:border-amber-300">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{card.label}</p>
                    <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold tracking-tight">
                      {card.value}
                    </p>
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

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
            Vermietungen
          </h1>
          <Badge tone="warning">Schritt 3 folgt</Badge>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Überblick über Fuhrpark, Videos und aktuelle Vermietungen.
        </p>
      </div>

      <Suspense fallback={<KpiSkeleton />}>
        <KpiGrid />
      </Suspense>

      <Card>
        <CardTitle>Buchungsverwaltung</CardTitle>
        <CardDescription>
          Freischaltcodes, Buchungsübersicht und druckbare Übergabeseiten kommen
          in Schritt 3. Bis dahin kannst du Fahrzeuge und die YouTube-Videothek
          pflegen.
        </CardDescription>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/admin/vehicles"
            className="inline-flex min-h-11 items-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white"
          >
            Zum Fuhrpark
          </Link>
          <Link
            href="/admin/videos"
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
          >
            Zur Videothek
          </Link>
        </div>
      </Card>
    </div>
  );
}
