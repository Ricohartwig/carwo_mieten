import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin",
};

export default function AdminPage() {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col px-5 py-8">
      <Link
        href="/"
        className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
      >
        ← Zur Startseite
      </Link>

      <div className="mt-8 flex items-center gap-2">
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Mitarbeiter-Admin
        </h1>
        <Badge tone="warning">Platzhalter</Badge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Fuhrpark, Videothek, Vermietungen und Anfragen folgen in den nächsten
        Ausbaustufen.
      </p>

      <Card className="mt-8">
        <CardTitle>Admin-Login</CardTitle>
        <CardDescription>
          Passwortschutz wird in Schritt 2 angebunden (`ADMIN_PASSWORD`).
        </CardDescription>
        <form className="mt-5 space-y-4" action="#" method="post">
          <Input
            name="password"
            type="password"
            label="Admin-Passwort"
            placeholder="••••••••"
            disabled
          />
          <button
            type="button"
            disabled
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-900 px-5 text-base font-semibold text-white opacity-60"
          >
            Anmelden (kommt in Schritt 2)
          </button>
        </form>
      </Card>
    </div>
  );
}
