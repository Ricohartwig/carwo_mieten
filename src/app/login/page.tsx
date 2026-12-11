import { RenterLoginForm } from "@/components/renter/RenterLoginForm";
import { InstallPwaBanner } from "@/components/pwa/InstallPwaBanner";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Willkommen an Bord",
  robots: { index: false, follow: false },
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
    <Card className="mt-8 space-y-1 p-6">
      <CardTitle className="text-[1.35rem]">Zugang zur Vermietung</CardTitle>
      <CardDescription>
        Buchungsnummer und Freischaltcode findest du auf dem Übergabeblatt bzw.
        im QR-Code.
      </CardDescription>
      <div className="mt-5">
        <RenterLoginForm defaultBooking={bookingParam} />
      </div>
    </Card>
  );
}

function LoginFormFallback() {
  return (
    <Card className="mt-8 p-6">
      <CardTitle>Zugang zur Vermietung</CardTitle>
      <CardDescription>Formular wird geladen …</CardDescription>
    </Card>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col px-5 py-10">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 underline-offset-4 transition-colors hover:text-carwo-ink hover:underline"
      >
        <span aria-hidden>←</span>
        Zurück zur Startseite
      </Link>

      <div className="carwo-rise flex flex-col items-start gap-5">
        <Image
          src="/carwo-icon.png"
          alt="CarWo"
          width={64}
          height={64}
          className="h-16 w-16 rounded-2xl"
          priority
        />
        <div>
          <p className="text-2xl font-extrabold tracking-tight text-carwo-ink">
            Car<span className="text-carwo-yellow">Wo</span>
          </p>
          <h1 className="mt-2 text-[1.6rem] font-semibold tracking-tight text-carwo-ink">
            Willkommen an Bord!
          </h1>
          <p className="mt-2 max-w-[34ch] text-[15px] leading-relaxed text-slate-600">
            Öffne deinen digitalen Camper-Guide für Erklärvideos, Maße und
            Service unterwegs.
          </p>
        </div>
      </div>

      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm searchParams={searchParams} />
      </Suspense>

      <div className="mt-6">
        <InstallPwaBanner />
      </div>
    </div>
  );
}
