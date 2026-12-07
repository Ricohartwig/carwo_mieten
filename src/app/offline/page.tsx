import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(245,158,11,0.22),transparent_50%),linear-gradient(165deg,#0F172A_0%,#1E293B_42%,#F8FAFC_42.2%)]"
      />

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-10">
        <p className="font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white">
          Car<span className="text-amber-400">Wo</span>
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="font-[family-name:var(--font-syne)] text-xl font-semibold tracking-tight text-slate-900">
            Du bist offline
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Die App-Shell bleibt nutzbar. Sobald du wieder Netz hast, werden
            Videos, Fahrzeugdaten und Anfragen neu geladen.
          </p>

          <div className="mt-5 grid gap-2">
            <Link
              href="/dashboard"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
            >
              Zum Dashboard
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Zur Startseite
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
