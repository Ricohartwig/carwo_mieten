import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BookingStepper, type BookingStep } from "./BookingStepper";

type BookingShellProps = {
  step: BookingStep;
  embed?: boolean;
  children: ReactNode;
  backHref?: string;
};

export function BookingShell({
  step,
  embed = false,
  children,
  backHref,
}: BookingShellProps) {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-[#0c1220] text-slate-100">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_-10%,rgba(255,201,71,0.22),transparent_42%),radial-gradient(ellipse_at_88%_8%,rgba(255,255,255,0.07),transparent_38%),linear-gradient(165deg,#0c1220_0%,#151d2e_48%,#0a101a_100%)]"
      />
      <div
        aria-hidden
        className="carwo-glow pointer-events-none absolute -left-20 top-28 h-64 w-64 rounded-full bg-carwo-yellow/20 blur-3xl"
      />
      <div
        aria-hidden
        className="carwo-drift pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
      />

      <header className="relative z-10 border-b border-white/10 bg-[#0c1220]/70 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-3.5 sm:px-6">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex min-h-10 items-center text-sm font-medium text-slate-300 transition hover:text-white"
            >
              ← Zurück
            </Link>
          ) : null}
          <Link
            href={embed ? "/buchen?embed=1" : "/buchen"}
            className="shrink-0"
          >
            <Image
              src="/carwo-logo-weiss.png"
              alt="CarWo"
              width={128}
              height={33}
              className="h-7 w-auto sm:h-8"
              priority
            />
          </Link>
          <div className="ml-auto hidden min-w-0 flex-1 justify-center px-4 lg:flex">
            <BookingStepper step={step} />
          </div>
          {!embed ? (
            <Link
              href="/"
              className="ml-auto text-sm font-medium text-slate-400 transition hover:text-carwo-yellow sm:ml-0"
            >
              Start
            </Link>
          ) : (
            <span className="ml-auto sm:ml-0" />
          )}
        </div>
        <div className="border-t border-white/5 px-4 py-3 lg:hidden">
          <BookingStepper step={step} />
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="relative z-10 border-t border-white/10">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:px-6">
          <p>CarWo · Am Galgenberg 46 · 01257 Dresden</p>
          <p>Camper mieten aus Dresden</p>
        </div>
      </footer>
    </div>
  );
}
