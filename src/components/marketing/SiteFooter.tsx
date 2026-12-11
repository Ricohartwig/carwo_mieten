import {
  EXTERNAL_LEGAL,
  MARKETING_CONTACT,
  MARKETING_NAV,
} from "@/lib/marketing/site";
import { MARKETING_CLASS_PAGES } from "@/lib/marketing/mietklassen";
import Image from "next/image";
import Link from "next/link";

const CITY_LINKS = [
  { href: "/camper-mieten-dresden", label: "Camper mieten Dresden" },
  { href: "/camper-mieten-leipzig", label: "Camper mieten Leipzig" },
  { href: "/camper-mieten-chemnitz", label: "Camper mieten Chemnitz" },
  { href: "/camper-mieten-berlin", label: "Camper mieten Berlin" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#0f172a] text-slate-300">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Image
            src="/carwo-logo-weiss.png"
            alt="CarWo"
            width={120}
            height={31}
            className="h-7 w-auto"
          />
          <p className="max-w-[28ch] text-sm leading-relaxed text-slate-400">
            Camper und Wohnmobile mieten in Dresden – persönlich vor Ort am
            Galgenberg.
          </p>
          <p className="text-sm text-slate-400">
            {MARKETING_CONTACT.addressLine1}
            <br />
            {MARKETING_CONTACT.addressLine2}
          </p>
          <p className="space-y-1 text-sm">
            <a
              href={`tel:${MARKETING_CONTACT.phoneTel}`}
              className="block text-slate-200 underline-offset-4 hover:text-carwo-yellow hover:underline"
            >
              {MARKETING_CONTACT.phoneDisplay}
            </a>
            <a
              href={`mailto:${MARKETING_CONTACT.email}`}
              className="block text-slate-200 underline-offset-4 hover:text-carwo-yellow hover:underline"
            >
              {MARKETING_CONTACT.email}
            </a>
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
            Entdecken
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {MARKETING_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {MARKETING_CLASS_PAGES.slice(0, 3).map((page) => (
              <li key={page.slug}>
                <Link
                  href={`/mietklassen/${page.slug}`}
                  className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
                >
                  {page.title.replace(" mieten", "")}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
            Regionen
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {CITY_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
            Service
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/faq"
                className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
              >
                FAQ
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
              >
                Mieter-Login
              </Link>
            </li>
            <li>
              <Link
                href="/buchen"
                className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
              >
                Verfügbarkeit prüfen
              </Link>
            </li>
            <li>
              <Link
                href="/impressum"
                className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
              >
                Impressum
              </Link>
            </li>
            <li>
              <a
                href={EXTERNAL_LEGAL.datenschutz}
                className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                Datenschutz
              </a>
            </li>
            <li>
              <a
                href={EXTERNAL_LEGAL.agb}
                className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                AGB
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <p>© {new Date().getFullYear()} CarWo · Dresden</p>
          <Link
            href="/admin"
            className="text-slate-400 underline-offset-4 hover:text-slate-300 hover:underline"
          >
            Mitarbeiter-Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
