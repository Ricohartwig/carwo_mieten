import { InstallPwaBanner } from "@/components/pwa/InstallPwaBanner";
import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(245,158,11,0.28),transparent_42%),radial-gradient(ellipse_at_90%_10%,rgba(15,23,42,0.55),transparent_40%),linear-gradient(165deg,#0F172A_0%,#1E293B_48%,#F8FAFC_48.2%)]"
      />
      <div
        aria-hidden
        className="carwo-glow pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-amber-500/25 blur-3xl"
      />
      <div
        aria-hidden
        className="carwo-drift pointer-events-none absolute inset-x-0 top-[28%] h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-lg items-center justify-between px-5 pt-6">
        <p className="font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white">
          Car<span className="text-amber-400">Wo</span>
        </p>
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <MapPin className="h-3.5 w-3.5 text-amber-400" />
          Dresden
        </p>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col px-5 pb-8 pt-10">
        <section className="carwo-rise flex flex-1 flex-col justify-center">
          <p className="font-[family-name:var(--font-syne)] text-[clamp(3.4rem,14vw,5rem)] font-extrabold leading-[0.92] tracking-[-0.04em] text-white">
            Car<span className="text-amber-400">Wo</span>
          </p>
          <h1 className="mt-5 max-w-[16ch] font-[family-name:var(--font-syne)] text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Dein Camper. Dein Guide.
          </h1>
          <p className="carwo-rise-delay mt-4 max-w-[32ch] text-base leading-relaxed text-slate-300">
            Erklärvideos, Technikdaten und Service für deine Vermietung – direkt
            auf dem Smartphone.
          </p>

          <div className="mt-8">
            <Link
              href="/login"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-base font-semibold tracking-tight text-slate-900 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
            >
              Zum Mieter-Login
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="mt-10 space-y-6">
          <InstallPwaBanner />

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5 text-sm text-slate-500">
            <p>Am Galgenberg 46 · 01257 Dresden</p>
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
            >
              Mitarbeiter-Admin
            </Link>
          </footer>
        </section>
      </main>
    </div>
  );
}
