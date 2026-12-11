import { MarketingShell } from "@/components/marketing/MarketingShell";
import { InstallPwaBanner } from "@/components/pwa/InstallPwaBanner";
import {
  MIETKLASSE_CODES,
  MIETKLASSE_FAMILY_LABELS,
  MIETKLASSE_HERO_IMAGE,
  MIETKLASSE_MODEL_LABELS,
  familyOf,
} from "@/lib/mietklassen";
import { ArrowRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Camper mieten in Dresden | CarWo",
  description:
    "Camper und Wohnmobile mieten in Dresden – unkompliziert bei CarWo am Galgenberg. Verfügbarkeit prüfen und online anfragen.",
};

const STEPS = [
  {
    title: "Klasse & Zeitraum",
    text: "Mietklasse wählen und Verfügbarkeit prüfen.",
  },
  {
    title: "Anfrage senden",
    text: "Wir melden uns mit Bestätigung und Preis.",
  },
  {
    title: "Abholung vor Ort",
    text: "Übergabe am Galgenberg 46 in Dresden.",
  },
  {
    title: "App für unterwegs",
    text: "Guide, Videos und Service auf dem Smartphone.",
  },
] as const;

const WHY = [
  {
    title: "Standort Dresden",
    text: "Abholung am Galgenberg – ideal für Sächsische Schweiz und Roadtrips ab Sachsen.",
  },
  {
    title: "Klare Mietklassen",
    text: "Vom Campervan bis zum Familienmobil – passend zu eurer Reise.",
  },
  {
    title: "Digitaler Guide",
    text: "Nach der Buchung: Erklärvideos, Tipps und Service direkt in der Mieter-App.",
  },
] as const;

/** Repräsentative Klassen für die Startseite (nicht alle Codes). */
const FEATURED = ["V1", "A1", "T2", "C2"] as const;

export default function HomePage() {
  return (
    <MarketingShell headerVariant="dark" tone="dark">
      <div className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,201,71,0.28),transparent_42%),radial-gradient(ellipse_at_90%_10%,rgba(255,255,255,0.06),transparent_40%),linear-gradient(165deg,#111827_0%,#1f2937_52%,#0f172a_100%)]"
        />
        <div
          aria-hidden
          className="carwo-glow pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-carwo-yellow/25 blur-3xl"
        />

        <section className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
          <div className="carwo-rise max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
              <MapPin className="h-3.5 w-3.5" />
              Dresden · Am Galgenberg
            </p>
            <Image
              src="/carwo-logo-weiss.png"
              alt="CarWo"
              width={320}
              height={82}
              className="mt-6 h-auto w-[min(100%,18.5rem)] sm:w-[20rem]"
              priority
            />
            <h1 className="mt-5 max-w-[18ch] font-[family-name:var(--font-syne)] text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Camper mieten in Dresden
            </h1>
            <p className="carwo-rise-delay mt-4 max-w-[40ch] text-base leading-relaxed text-slate-200 sm:text-lg">
              Unkompliziert vor Ort bei CarWo – Verfügbarkeit prüfen, anfragen
              und mit dem digitalen Guide losfahren.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/buchen"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-carwo-yellow px-5 text-base font-semibold tracking-tight text-carwo-ink shadow-lg shadow-carwo-yellow/25 transition hover:brightness-105"
              >
                Verfügbarkeit prüfen
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/standort"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-5 text-base font-semibold tracking-tight text-white transition hover:bg-white/10"
              >
                Standort & Anfahrt
              </Link>
            </div>
          </div>
        </section>
      </div>

      <section className="bg-carwo-bg px-4 py-14 text-carwo-ink sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight sm:text-3xl">
            Warum CarWo
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Vermietung aus Dresden – für Gäste aus Sachsen, Leipzig, Chemnitz
            und Berlin.
          </p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-3">
            {WHY.map((item) => (
              <li key={item.title} className="space-y-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white px-4 py-14 text-carwo-ink sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight sm:text-3xl">
                Mietklassen
              </h2>
              <p className="mt-2 text-slate-600">
                Vom Campervan bis zum Wohnwagen – passend zu eurer Reise.
              </p>
            </div>
            <Link
              href="/mietklassen"
              className="text-sm font-semibold text-amber-800 underline-offset-2 hover:underline"
            >
              Alle Klassen
            </Link>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED.map((code) => {
              const family = familyOf(code);
              const familyLabel = family
                ? MIETKLASSE_FAMILY_LABELS[family]
                : code;
              return (
                <li key={code}>
                  <Link
                    href={`/buchen/${code}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#0f172a] transition hover:border-amber-400/60"
                  >
                    <div className="relative flex h-40 items-center justify-center bg-gradient-to-b from-slate-800 to-slate-950 p-4">
                      <Image
                        src={MIETKLASSE_HERO_IMAGE[code]}
                        alt={MIETKLASSE_MODEL_LABELS[code]}
                        width={280}
                        height={160}
                        className="h-full w-auto object-contain transition group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="space-y-1 p-4 text-white">
                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">
                        {code} · {familyLabel}
                      </p>
                      <p className="font-semibold">
                        {MIETKLASSE_MODEL_LABELS[code]}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-slate-500">
            {MIETKLASSE_CODES.length} offizielle Mietklassen im Katalog.
          </p>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-carwo-bg px-4 py-14 text-carwo-ink sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight sm:text-3xl">
            So läuft’s
          </h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  Schritt {index + 1}
                </p>
                <h3 className="text-lg font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white px-4 py-14 text-carwo-ink sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight sm:text-3xl">
              Standort Galgenberg
            </h2>
            <p className="mt-2 text-slate-600">
              Am Galgenberg 46, 01257 Dresden – Übergabe und Rückgabe vor Ort.
              Auch aus Leipzig, Chemnitz oder Berlin gut erreichbar.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/standort"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Anfahrt ansehen
            </Link>
            <Link
              href="/buchen"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-carwo-yellow px-5 text-sm font-semibold text-carwo-ink hover:brightness-105"
            >
              Jetzt anfragen
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-800 bg-[#0b1220] px-4 py-12 text-white sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold tracking-tight">
              Bereit für die nächste Tour?
            </h2>
            <p className="mt-1 text-slate-300">
              Verfügbarkeit prüfen – Antwort von CarWo Dresden.
            </p>
          </div>
          <Link
            href="/buchen"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-carwo-yellow px-5 text-base font-semibold text-carwo-ink hover:brightness-105"
          >
            Camper mieten
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mx-auto mt-8 max-w-6xl">
          <InstallPwaBanner />
        </div>
      </section>
    </MarketingShell>
  );
}
