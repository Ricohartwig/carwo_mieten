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
    <div className="relative flex min-h-full flex-1 flex-col bg-[linear-gradient(180deg,#f8fafc_0%,#eef2f7_48%,#f8fafc_100%)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_15%_0%,rgba(255,201,71,0.22),transparent_55%),radial-gradient(ellipse_at_90%_10%,rgba(17,24,39,0.06),transparent_45%)]"
      />

      <header className="relative z-10 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex min-h-10 items-center text-sm font-medium text-slate-600 underline-offset-4 hover:text-carwo-ink hover:underline"
            >
              Zurück
            </Link>
          ) : null}
          <Link href={embed ? "/buchen?embed=1" : "/buchen"} className="shrink-0">
            <Image
              src="/carwo-icon.png"
              alt="CarWo"
              width={120}
              height={40}
              className="h-8 w-auto"
              priority
            />
          </Link>
          <div className="ml-auto hidden min-w-0 flex-1 justify-center sm:flex">
            <BookingStepper step={step} />
          </div>
          {!embed ? (
            <Link
              href="/"
              className="ml-auto text-sm font-medium text-slate-500 underline-offset-4 hover:text-carwo-ink hover:underline sm:ml-0"
            >
              App
            </Link>
          ) : (
            <span className="ml-auto sm:ml-0" />
          )}
        </div>
        <div className="border-t border-slate-100 px-4 py-3 sm:hidden">
          <BookingStepper step={step} />
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="relative z-10 border-t border-slate-200/80 bg-white/70">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <p>CarWo · Am Galgenberg 46 · 01257 Dresden</p>
          <p>© {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
