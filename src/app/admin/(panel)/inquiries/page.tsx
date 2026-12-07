import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kundenanfragen",
};

export const instant = false;

export default function AdminInquiriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
            Kundenanfragen
          </h1>
          <Badge tone="warning">Schritt 5 folgt</Badge>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Kauf- und Verlängerungsanfragen der Mieter.
        </p>
      </div>

      <Card>
        <CardTitle>Platzhalter</CardTitle>
        <CardDescription>
          Die Lead-Übersicht inkl. Statuspflege wird in Schritt 5 angebunden.
          Bis dahin erscheinen Anfragen noch nicht in dieser Ansicht.
        </CardDescription>
      </Card>
    </div>
  );
}
