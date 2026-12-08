"use client";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { Bell, BellRing, Share, Smartphone, X } from "lucide-react";
import { useEffect, useState } from "react";

const DISMISS_KEY = "carwo-push-optin-dismissed";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

function isStandaloneDisplay(): boolean {
  if (typeof window === "undefined") return false;
  const media = window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return media || iosStandalone;
}

function isIosDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function PushOptInBanner({ className }: { className?: string }) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [iosNeedsInstall, setIosNeedsInstall] = useState(false);
  const [canRequestPush, setCanRequestPush] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
    if (!vapid) return;
    if (window.localStorage.getItem(DISMISS_KEY) === "1") return;

    const ios = isIosDevice();
    const standalone = isStandaloneDisplay();
    const notificationSupported = "Notification" in window;
    const swSupported = "serviceWorker" in navigator;

    if (ios && !standalone) {
      // Safari/iOS: Push erst nach Homescreen-Installation möglich
      setIosNeedsInstall(true);
      setCanRequestPush(false);
      setVisible(true);
      return;
    }

    if (!notificationSupported || !swSupported) return;
    if (Notification.permission === "granted") return;
    if (Notification.permission === "denied") return;

    setIosNeedsInstall(false);
    setCanRequestPush(true);
    setVisible(true);
  }, []);

  if (!visible && !done) return null;

  const dismiss = () => {
    window.localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  const enable = async () => {
    setBusy(true);
    setError(null);
    try {
      const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
      if (!vapid) {
        setError("Push ist noch nicht konfiguriert.");
        return;
      }

      if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        setError(
          "Benachrichtigungen sind in diesem Browser nicht verfügbar. Auf dem iPhone bitte zuerst zum Homescreen hinzufügen.",
        );
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setError("Benachrichtigungen wurden nicht erlaubt.");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      const subscription =
        existing ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapid) as BufferSource,
        }));

      const json = subscription.toJSON();
      const response = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: {
            p256dh: json.keys?.p256dh,
            auth: json.keys?.auth,
          },
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(data.error || "Speichern der Push-Anmeldung fehlgeschlagen.");
        return;
      }

      setDone(true);
      setVisible(false);
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Push konnte nicht aktiviert werden.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <aside
        className={cn(
          "rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950",
          className,
        )}
      >
        <div className="flex items-start gap-3">
          <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <p className="text-sm font-medium">
            Reise-Tipps und Rückgabe-Erinnerungen sind aktiv.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={cn(
        "relative overflow-hidden rounded-2xl border-2 border-carwo-ink/10 bg-carwo-yellow p-4 text-carwo-ink shadow-sm",
        className,
      )}
      aria-label="Reise-Tipps aktivieren"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/35 blur-2xl"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
            {iosNeedsInstall ? (
              <Smartphone className="h-5 w-5" />
            ) : (
              <Bell className="h-5 w-5" />
            )}
          </span>
          <div>
            <p className="text-base font-semibold leading-snug tracking-tight">
              {iosNeedsInstall
                ? "App zum Homescreen – dann Tipps per Push"
                : "Reise-Tipps & Rückgabe-Erinnerung aktivieren"}
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-carwo-ink/80">
              {iosNeedsInstall
                ? "Auf dem iPhone gehen Web-Push-Benachrichtigungen nur, wenn CarWo als App auf dem Homescreen liegt (Safari-Limit)."
                : "Erhalte freundliche Hinweise zum richtigen Zeitpunkt – z. B. Videos am ersten Abend und Tipps vor der Rückgabe."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-carwo-ink/60 hover:bg-carwo-ink/10 hover:text-carwo-ink"
          aria-label="Hinweis schließen"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {iosNeedsInstall ? (
        <ol className="relative mt-3 space-y-2 rounded-2xl bg-white/55 px-3 py-3 text-sm leading-relaxed text-carwo-ink">
          <li className="flex gap-2">
            <Share className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Tippe in Safari unten auf{" "}
              <strong className="font-semibold">Teilen</strong>
            </span>
          </li>
          <li className="pl-6">
            Wähle{" "}
            <strong className="font-semibold">Zum Home-Bildschirm</strong>
          </li>
          <li className="pl-6">
            Öffne CarWo von dort und aktiviere dann Benachrichtigungen
          </li>
        </ol>
      ) : null}

      {error ? (
        <p className="relative mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      {canRequestPush ? (
        <div className="relative mt-3">
          <Button
            type="button"
            onClick={enable}
            disabled={busy}
            size="lg"
            className="w-full bg-carwo-ink text-carwo-yellow hover:brightness-110 focus-visible:ring-carwo-ink"
          >
            {busy ? "Wird aktiviert…" : "Benachrichtigungen jetzt erlauben"}
          </Button>
        </div>
      ) : null}
    </aside>
  );
}
