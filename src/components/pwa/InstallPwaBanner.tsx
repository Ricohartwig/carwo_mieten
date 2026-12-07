"use client";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { Download, Share, X } from "lucide-react";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "carwo-pwa-banner-dismissed";

function isStandaloneDisplay(): boolean {
  if (typeof window === "undefined") return false;
  const media = window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return media || iosStandalone;
}

function isIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome/.test(ua);
  return isIos && isSafari;
}

export function InstallPwaBanner({ className }: { className?: string }) {
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    null,
  );

  useEffect(() => {
    if (isStandaloneDisplay()) return;
    if (window.localStorage.getItem(DISMISS_KEY) === "1") return;

    setIos(isIosSafari());

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    // iOS hat kein beforeinstallprompt – Banner trotzdem zeigen
    const timer = window.setTimeout(() => {
      if (isIosSafari()) setVisible(true);
    }, 800);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.clearTimeout(timer);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    window.localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  const install = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  return (
    <aside
      className={cn(
        "relative overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4 text-slate-50 shadow-lg",
        className,
      )}
      aria-label="App installieren"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-amber-500/20 blur-2xl"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">
            Auf dem Homescreen
          </p>
          <p className="mt-1 text-base font-semibold tracking-tight">
            CarWo Camper wie eine App nutzen
          </p>
        </div>
        <Button
          variant="ghost"
          className="min-h-11 min-w-11 shrink-0 px-0 text-slate-200 hover:bg-white/10"
          onClick={dismiss}
          aria-label="Hinweis schließen"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {ios ? (
        <ol className="relative mt-3 space-y-2 text-sm leading-relaxed text-slate-200">
          <li className="flex gap-2">
            <Share className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            Tippe unten auf <strong className="mx-1 font-semibold text-white">Teilen</strong>
          </li>
          <li>
            Wähle <strong className="font-semibold text-white">Zum Home-Bildschirm</strong>
          </li>
        </ol>
      ) : (
        <div className="relative mt-4">
          <Button
            size="lg"
            className="w-full"
            onClick={install}
            disabled={!deferredPrompt}
          >
            <Download className="h-4 w-4" />
            App installieren
          </Button>
          {!deferredPrompt ? (
            <p className="mt-2 text-xs text-slate-300">
              Installation wird vom Browser angeboten, sobald verfügbar.
            </p>
          ) : null}
        </div>
      )}
    </aside>
  );
}
