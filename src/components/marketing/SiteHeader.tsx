"use client";

import { MARKETING_CTA, MARKETING_NAV } from "@/lib/marketing/site";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type SiteHeaderProps = {
  variant?: "dark" | "light";
};

export function SiteHeader({ variant = "dark" }: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dark = variant === "dark";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass = dark
    ? "text-sm font-medium text-slate-200 transition hover:text-white"
    : "text-sm font-medium text-slate-700 transition hover:text-carwo-ink";

  const activeClass = dark ? "text-white" : "text-carwo-ink";

  return (
    <header
      className={
        dark
          ? "sticky top-0 z-40 border-b border-white/10 bg-[#111827]/85 backdrop-blur-md"
          : "sticky top-0 z-40 border-b border-carwo-border bg-white/90 backdrop-blur-md"
      }
    >
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="shrink-0" aria-label="CarWo Startseite">
          <Image
            src={dark ? "/carwo-logo-weiss.png" : "/carwo-logo-weiss.png"}
            alt="CarWo"
            width={128}
            height={33}
            className={`h-7 w-auto sm:h-8 ${dark ? "" : "brightness-0"}`}
            priority
          />
        </Link>

        <nav className="ml-4 hidden items-center gap-5 md:flex" aria-label="Hauptnavigation">
          {MARKETING_NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${linkClass} ${active ? activeClass : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href={MARKETING_CTA.href}
            className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-carwo-yellow px-4 text-sm font-semibold tracking-tight text-carwo-ink shadow-md shadow-carwo-yellow/20 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carwo-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
          >
            {MARKETING_CTA.label}
          </Link>
          <button
            type="button"
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-2xl border md:hidden ${
              dark
                ? "border-white/20 text-white hover:bg-white/10"
                : "border-carwo-border text-carwo-ink hover:bg-slate-50"
            }`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className={
            dark
              ? "border-t border-white/10 bg-[#111827] px-4 py-4 md:hidden"
              : "border-t border-carwo-border bg-white px-4 py-4 md:hidden"
          }
        >
          <nav className="flex flex-col gap-1" aria-label="Mobilnavigation">
            {MARKETING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-3 text-base font-medium ${
                  dark
                    ? "text-slate-100 hover:bg-white/5"
                    : "text-carwo-ink hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
