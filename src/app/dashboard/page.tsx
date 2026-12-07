import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col px-5 py-8">
      <p className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight">
        Car<span className="text-amber-500">Wo</span>
      </p>
      <div className="mt-4 flex items-center gap-2">
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Mieter-Dashboard
        </h1>
        <Badge tone="neutral">Platzhalter</Badge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Hier erscheinen später Videos, Technikdaten, Checklisten und Service für
        dein Mietfahrzeug.
      </p>

      <Card className="mt-8">
        <CardTitle>Noch nicht freigeschaltet</CardTitle>
        <CardDescription>
          Melde dich über den Mieter-Login an, sobald die Session-Auth
          implementiert ist.
        </CardDescription>
        <Link
          href="/login"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
        >
          Zum Login
        </Link>
      </Card>
    </div>
  );
}
