import { InstallPwaBanner } from "@/components/pwa/InstallPwaBanner";
import { ArrowRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-[#111827]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,201,71,0.28),transparent_42%),radial-gradient(ellipse_at_90%_10%,rgba(255,255,255,0.06),transparent_40%),linear-gradient(165deg,#111827_0%,#1f2937_52%,#0f172a_100%)]"
      />
      <div
        aria-hidden
        className="carwo-glow pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-carwo-yellow/25 blur-3xl"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-lg items-center justify-between px-5 pt-6">
        <Image
          src="/carwo-logo-weiss.png"
          alt="CarWo"
          width={128}
          height={33}
          className="h-8 w-auto"
          priority
        />
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
          <MapPin className="h-3.5 w-3.5 text-carwo-yellow" />
          Dresden
        </p>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col px-5 pb-8 pt-10">
        <section className="carwo-rise flex flex-1 flex-col justify-center">
          <Image
            src="/carwo-logo-weiss.png"
            alt="CarWo"
            width={320}
            height={82}
            className="h-auto w-[min(100%,18.5rem)] sm:w-[20rem]"
            priority
          />
          <h1 className="mt-5 max-w-[16ch] text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Dein Camper. Dein Guide.
          </h1>
          <p className="carwo-rise-delay mt-4 max-w-[32ch] text-base leading-relaxed text-slate-200">
            Erklärvideos, Technikdaten und Service für deine Vermietung – direkt
            auf dem Smartphone.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/buchen"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-carwo-yellow px-5 text-base font-semibold tracking-tight text-carwo-ink shadow-lg shadow-carwo-yellow/25 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carwo-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
            >
              Camper mieten
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-5 text-base font-semibold tracking-tight text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carwo-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
            >
              Zum Mieter-Login
            </Link>
          </div>
        </section>

        <section className="mt-10 space-y-6">
          <InstallPwaBanner />

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-sm text-slate-400">
            <p>Am Galgenberg 46 · 01257 Dresden</p>
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline"
            >
              Mitarbeiter-Admin
            </Link>
          </footer>
        </section>
      </main>
    </div>
  );
}
