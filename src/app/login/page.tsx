import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Mieter-Login",
};

async function LoginForm({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const bookingParam = typeof params.booking === "string" ? params.booking : "";

  return (
    <Card className="mt-8">
      <div className="mb-4 flex items-center gap-2">
        <CardTitle>Zugang zur Vermietung</CardTitle>
        <Badge tone="accent">Platzhalter</Badge>
      </div>
      <CardDescription>
        Beispiel: Buchung <code className="font-semibold">CW-2026-101</code>,
        Code <code className="font-semibold">CARWO6</code>
      </CardDescription>

      <form className="mt-5 space-y-4" action="#" method="post">
        <Input
          name="booking"
          label="Buchungsnummer"
          placeholder="CW-2026-101"
          defaultValue={bookingParam}
          autoComplete="username"
          disabled
        />
        <Input
          name="accessCode"
          label="Freischaltcode"
          placeholder="6-stelliger Code"
          inputMode="text"
          autoComplete="current-password"
          disabled
        />
        <button
          type="button"
          disabled
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-900 px-5 text-base font-semibold text-white opacity-60"
        >
          Anmelden (kommt in Schritt 4)
        </button>
      </form>
    </Card>
  );
}

function LoginFormFallback() {
  return (
    <Card className="mt-8">
      <CardTitle>Zugang zur Vermietung</CardTitle>
      <CardDescription>Formular wird geladen …</CardDescription>
    </Card>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col px-5 py-8">
      <Link
        href="/"
        className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Zur Startseite
      </Link>

      <div className="mt-8">
        <p className="font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-slate-900">
          Car<span className="text-amber-500">Wo</span>
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Mieter-Login
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Melde dich mit Buchungsnummer und Freischaltcode an. (Login-Logik folgt
          in einem späteren Schritt.)
        </p>
      </div>

      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
