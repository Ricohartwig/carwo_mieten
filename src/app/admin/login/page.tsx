import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin-Login",
  robots: { index: false, follow: false },
};

export const instant = false;

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(245,158,11,0.22),transparent_40%),linear-gradient(180deg,#0F172A_0%,#1E293B_42%,#F8FAFC_42.1%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-10 pt-8">
        <Link
          href="/"
          className="text-sm font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline"
        >
          ← Zur Startseite
        </Link>

        <div className="mt-10">
          <p className="font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white">
            Car<span className="text-amber-400">Wo</span>
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-semibold text-white">
            Mitarbeiter-Login
          </h1>
          <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-slate-300">
            Mit E-Mail und Passwort anmelden – Fuhrpark, Videothek, Buchungen
            und Kundenanfragen.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <AdminLoginForm />
        </div>
      </div>
    </div>
  );
}
