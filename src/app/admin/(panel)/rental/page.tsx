import { RentalSubNav } from "@/components/admin/RentalSubNav";
import {
  listRentalExtras,
  listRentalSeasonRates,
  listRentalSettings,
  rentalSettingsMap,
} from "@/lib/admin/data";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import {
  FileText,
  Package,
  Settings2,
  Tags,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Katalog",
};

export const instant = false;

async function RentalHub() {
  await connection();
  const year = Number.parseInt(berlinTodayIsoDate().slice(0, 4), 10);
  const [extras, seasonRates, settings] = await Promise.all([
    listRentalExtras(),
    listRentalSeasonRates(year),
    listRentalSettings(),
  ]);
  const map = rentalSettingsMap(settings);
  const pricedCells = seasonRates.filter((row) => row.daily_rate != null).length;
  const totalCells = Math.max(seasonRates.length, 1);

  const cards = [
    {
      href: "/admin/rental/extras",
      title: "Extras & Zubehör",
      body: `${extras.length} Einträge · aktiv ${extras.filter((e) => e.is_active).length}`,
      icon: Package,
    },
    {
      href: `/admin/rental/rates?year=${year}`,
      title: "Saisonpreise",
      body: `${pricedCells} von ${totalCells} Saisonpreisen ${year} gesetzt`,
      icon: Tags,
    },
    {
      href: "/admin/rental/settings",
      title: "Einstellungen",
      body: `Station ${map.station_name || "—"} · Kaution ${map.deposit_eur || "—"} € · Regeln & Zeiten`,
      icon: Settings2,
    },
    {
      href: "/admin/rental/textvorlagen",
      title: "Textvorlagen",
      body: "Mails, Hinweise, Zugangsblatt – zentral anpassen",
      icon: FileText,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-amber-400 hover:shadow-sm"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-[family-name:var(--font-syne)] text-lg font-semibold tracking-tight">
              {card.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{card.body}</p>
          </Link>
        );
      })}
    </div>
  );
}

export default function AdminRentalPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Katalog
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Angebot, Preise, Betriebsregeln und Textvorlagen für Buchung und
          Embed (carwo.de).
        </p>
      </div>
      <RentalSubNav />
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <RentalHub />
      </Suspense>
    </div>
  );
}
