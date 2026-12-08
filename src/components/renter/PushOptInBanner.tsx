"use client";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { Bell, BellRing, X } from "lucide-react";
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

export function PushOptInBanner({ className }: { className?: string }) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window) || !("serviceWorker" in navigator)) return;

    const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
    if (!vapid) return;
    if (window.localStorage.getItem(DISMISS_KEY) === "1") return;
    if (Notification.permission === "granted") return;
    if (Notification.permission === "denied") return;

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
        "relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm",
        className,
      )}
      aria-label="Reise-Tipps aktivieren"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-carwo-yellow/30 text-carwo-ink">
            <Bell className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-carwo-ink">
              Reise-Tipps & Rückgabe-Erinnerung aktivieren
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-slate-600">
              Erhalte freundliche Hinweise zum richtigen Zeitpunkt – z. B. Videos
              am ersten Abend und Tipps vor der Rückgabe.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Hinweis schließen"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {error ? (
        <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="mt-3">
        <Button type="button" onClick={enable} disabled={busy} className="w-full">
          {busy ? "Wird aktiviert…" : "Benachrichtigungen erlauben"}
        </Button>
      </div>
    </aside>
  );
}
