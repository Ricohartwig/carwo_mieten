import { RenterLoginForm } from "@/components/renter/RenterLoginForm";
import { InstallPwaBanner } from "@/components/pwa/InstallPwaBanner";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { ArrowLeft, FileText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Mieter-Login",
};

export const instant = false;

async function LoginForm({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const bookingParam = typeof params.booking === "string" ? params.booking : "";

  return (
    <Card className="mt-8">
      <CardTitle>Zugang zur Vermietung</CardTitle>
      <CardDescription>
        Melde dich mit der Buchungsnummer und dem Freischaltcode von deinem
        Übergabeblatt an.
      </CardDescription>

      <div className="mt-5">
        <RenterLoginForm defaultBooking={bookingParam} />
      </div>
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
          Buchungsnummer und Freischaltcode findest du auf dem Übergabeblatt
          bzw. im QR-Code von CarWo Dresden.
        </p>
      </div>

      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm searchParams={searchParams} />
      </Suspense>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
        <FileText className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
        <p>
          Kein Code zur Hand? Schau auf dem{" "}
          <strong className="font-semibold text-slate-800">Übergabeblatt</strong>{" "}
          nach – dort stehen Buchungsnummer, Freischaltcode und der QR-Link.
        </p>
      </div>

      <div className="mt-6">
        <InstallPwaBanner />
      </div>
    </div>
  );
}
