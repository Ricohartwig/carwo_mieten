import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-carwo-bg">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,201,71,0.28),transparent_48%),linear-gradient(165deg,#111827_0%,#1f2937_40%,#F8FAFC_40.2%)]"
      />

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-10">
        <Image
          src="/carwo-logo-weiss.png"
          alt="CarWo"
          width={140}
          height={36}
          className="h-8 w-auto"
          priority
        />

        <div className="mt-8 rounded-2xl border border-carwo-border bg-white p-5">
          <h1 className="text-xl font-semibold tracking-tight text-carwo-ink">
            Du bist offline
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
            Die App-Shell bleibt nutzbar. Notruf 112 funktioniert trotzdem –
            Maße und Checklisten aus dem Cache, sobald sie zuvor geladen wurden.
          </p>

          <div className="mt-5 grid gap-2">
            <a
              href="tel:112"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-carwo-danger px-4 text-sm font-semibold text-white"
            >
              Notruf 112
            </a>
            <Link
              href="/dashboard"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-carwo-yellow px-4 text-sm font-semibold text-carwo-ink"
            >
              Zum Dashboard
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-carwo-border bg-white px-4 text-sm font-semibold text-carwo-ink"
            >
              Zur Startseite
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
