import { ExportsSubNav } from "@/components/admin/ExportsSubNav";
import { Card, CardTitle } from "@/components/ui/Card";
import {
  AlertTriangle,
  CalendarDays,
  FileSpreadsheet,
  Wallet,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Exporte / PDF",
};

export const instant = false;

const EXPORTS = [
  {
    href: "/admin/print/belegung",
    title: "Belegung",
    description: "Monats-Belegung: Fahrzeuge und Buchungen als Druckliste.",
    icon: CalendarDays,
  },
  {
    href: "/admin/print/umsatz",
    title: "Umsatz",
    description: "Alle nicht stornierten Vermietungen mit Mietpreis-Summe.",
    icon: FileSpreadsheet,
  },
  {
    href: "/admin/print/schaeden",
    title: "Schäden",
    description: "Offene Schäden inkl. Fahrzeug und Mieter.",
    icon: AlertTriangle,
  },
  {
    href: "/admin/print/offene-posten",
    title: "Offene Posten",
    description: "Anzahlung, Restzahlung und Kaution ohne Zahlung.",
    icon: Wallet,
  },
  {
    href: "/admin/print/abfahrten",
    title: "Abfahrten-Protokoll",
    description:
      "Kompakte Übergabeliste (Wunschtag) – Mieter, Fahrzeug, Schäden, Extras.",
    icon: CalendarDays,
  },
] as const;

export default function AdminExportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Exporte / PDF
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Druckseiten öffnen und im Browser als PDF speichern – oder unter
          Auswertungen Kennzahlen prüfen.
        </p>
      </div>

      <ExportsSubNav />

      <div className="grid gap-4 sm:grid-cols-2">
        {EXPORTS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.href} className="space-y-3">
              <CardTitle className="inline-flex items-center gap-2">
                <Icon className="h-5 w-5 text-amber-600" />
                {item.title}
              </CardTitle>
              <p className="text-sm text-slate-600">{item.description}</p>
              <Link
                href={item.href}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
              >
                Öffnen
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
