"use client";

import {
  createJourneyImpulseAction,
  updateJourneyImpulseAction,
  type ImpulseActionState,
} from "@/app/admin/(panel)/impulses/actions";
import { Button } from "@/components/ui/Button";
import type { ImpulseLogWithBooking } from "@/lib/admin/data";
import {
  IMPULSE_TIMING_LABELS,
  IMPULSE_TIMING_TYPES,
  timingNeedsOffset,
  type ImpulseTimingType,
} from "@/lib/journey/impulse-timing";
import { formatDateDe } from "@/lib/utils/format";
import type { JourneyImpulse } from "@/types/database";
import { Bell, Loader2, Mail, Play, Plus } from "lucide-react";
import { useActionState, useState, useTransition } from "react";

const SEND_HOURS = Array.from({ length: 12 }, (_, i) => i + 9); // 09–20

const initialState: ImpulseActionState = {};

function TimingFields({
  timingType,
  offsetDays,
  disabled,
  onTimingTypeChange,
}: {
  timingType: ImpulseTimingType | string;
  offsetDays: number;
  disabled?: boolean;
  onTimingTypeChange?: (value: ImpulseTimingType) => void;
}) {
  const [localType, setLocalType] = useState<string>(timingType);
  const effectiveType = onTimingTypeChange ? localType : timingType;
  const showOffset = timingNeedsOffset(effectiveType);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">
          Relativer Zeitpunkt zur Buchung
        </span>
        <select
          name="timing_type"
          value={onTimingTypeChange ? localType : undefined}
          defaultValue={onTimingTypeChange ? undefined : timingType}
          disabled={disabled}
          onChange={
            onTimingTypeChange
              ? (event) => {
                  const next = event.target.value as ImpulseTimingType;
                  setLocalType(next);
                  onTimingTypeChange(next);
                }
              : undefined
          }
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        >
          {IMPULSE_TIMING_TYPES.map((type) => (
            <option key={type} value={type}>
              {IMPULSE_TIMING_LABELS[type]}
            </option>
          ))}
        </select>
      </label>

      {showOffset ? (
        <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
          <span className="font-medium text-slate-800">
            {effectiveType === "days_after_start"
              ? "Tage nach Start"
              : "Tage vor Rückgabe"}
          </span>
          <input
            type="number"
            name="timing_offset_days"
            min={0}
            max={365}
            step={1}
            defaultValue={offsetDays}
            required
            disabled={disabled}
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </label>
      ) : (
        <input type="hidden" name="timing_offset_days" value="0" />
      )}
    </div>
  );
}

function ImpulseCard({ impulse }: { impulse: JourneyImpulse }) {
  const bound = updateJourneyImpulseAction.bind(null, impulse.id);
  const [state, formAction, isPending] = useActionState(bound, initialState);
  const [timingType, setTimingType] = useState(
    impulse.timing_type || "departure_day",
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            {impulse.trigger_key}
          </p>
          <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
            <span className="font-medium text-slate-800">Name / Label</span>
            <input
              name="label"
              defaultValue={impulse.label}
              required
              disabled={isPending}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </label>
        </div>
        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={impulse.is_active}
            disabled={isPending}
            className="h-4 w-4 rounded border-slate-300"
          />
          {impulse.is_active ? "Aktiv" : "Pausiert"}
        </label>
      </div>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {state.success}
        </p>
      ) : null}

      <input
        type="hidden"
        name="target_path"
        value={impulse.target_path || "/dashboard"}
      />

      <TimingFields
        timingType={timingType}
        offsetDays={impulse.timing_offset_days ?? 0}
        disabled={isPending}
        onTimingTypeChange={setTimingType}
      />

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">
          Versand-Uhrzeit (Europe/Berlin)
        </span>
        <select
          name="send_hour"
          defaultValue={String(impulse.send_hour)}
          disabled={isPending}
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        >
          {SEND_HOURS.map((hour) => (
            <option key={hour} value={hour}>
              {String(hour).padStart(2, "0")}:00 Uhr
            </option>
          ))}
          {!SEND_HOURS.includes(impulse.send_hour) ? (
            <option value={impulse.send_hour}>
              {String(impulse.send_hour).padStart(2, "0")}:00 Uhr
            </option>
          ) : null}
        </select>
      </label>

      <div className="flex flex-wrap gap-4">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            name="send_push"
            defaultChecked={impulse.send_push}
            disabled={isPending}
            className="h-4 w-4 rounded border-slate-300"
          />
          <Bell className="h-4 w-4 text-amber-500" />
          Push-Nachricht senden
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            name="send_email"
            defaultChecked={impulse.send_email}
            disabled={isPending}
            className="h-4 w-4 rounded border-slate-300"
          />
          <Mail className="h-4 w-4 text-amber-500" />
          E-Mail senden
        </label>
      </div>

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Titel / E-Mail-Betreff</span>
        <input
          name="title"
          defaultValue={impulse.title}
          required
          disabled={isPending}
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Nachrichtentext</span>
        <textarea
          name="message"
          defaultValue={impulse.message}
          required
          disabled={isPending}
          rows={4}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
        <span className="text-xs text-slate-500">
          Platzhalter: {"{name}"} (Vorname) und {"{vehicle}"} (Fahrzeugname).
        </span>
      </label>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Speichern…" : "Impuls speichern"}
      </Button>
    </form>
  );
}

function CreateImpulseCard() {
  const [state, formAction, isPending] = useActionState(
    createJourneyImpulseAction,
    initialState,
  );
  const [timingType, setTimingType] =
    useState<ImpulseTimingType>("days_after_start");

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-5"
    >
      <div className="flex items-center gap-2">
        <Plus className="h-5 w-5 text-amber-600" />
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
          Neuen Impuls anlegen
        </h2>
      </div>
      <p className="text-sm text-slate-600">
        Timing, Uhrzeit, Kanäle und Texte sind frei konfigurierbar. Der interne
        Schlüssel wird automatisch vergeben.
      </p>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {state.success}
        </p>
      ) : null}

      <input type="hidden" name="target_path" value="/dashboard" />
      <input type="hidden" name="is_active" value="on" />

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Name / Label</span>
        <input
          name="label"
          required
          disabled={isPending}
          placeholder="z. B. Tag 3 Check-in"
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      <TimingFields
        timingType={timingType}
        offsetDays={1}
        disabled={isPending}
        onTimingTypeChange={setTimingType}
      />

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">
          Versand-Uhrzeit (Europe/Berlin)
        </span>
        <select
          name="send_hour"
          defaultValue="12"
          disabled={isPending}
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        >
          {SEND_HOURS.map((hour) => (
            <option key={hour} value={hour}>
              {String(hour).padStart(2, "0")}:00 Uhr
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap gap-4">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            name="send_push"
            defaultChecked
            disabled={isPending}
            className="h-4 w-4 rounded border-slate-300"
          />
          <Bell className="h-4 w-4 text-amber-500" />
          Push-Nachricht senden
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            name="send_email"
            defaultChecked
            disabled={isPending}
            className="h-4 w-4 rounded border-slate-300"
          />
          <Mail className="h-4 w-4 text-amber-500" />
          E-Mail senden
        </label>
      </div>

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Titel / E-Mail-Betreff</span>
        <input
          name="title"
          required
          disabled={isPending}
          placeholder="Hallo {name}…"
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Nachrichtentext</span>
        <textarea
          name="message"
          required
          disabled={isPending}
          rows={3}
          placeholder="Nachricht für {name} mit {vehicle}…"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Anlegen…" : "Impuls anlegen"}
      </Button>
    </form>
  );
}

function ManualRunButton() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = () => {
    setMessage(null);
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/cron/journey-impulses", {
          method: "POST",
          credentials: "same-origin",
        });
        const data = (await response.json()) as {
          ok?: boolean;
          error?: string;
          triggered?: unknown[];
          berlinDate?: string;
          berlinHour?: number;
        };
        if (!response.ok || !data.ok) {
          setError(data.error || "Prüfung fehlgeschlagen.");
          return;
        }
        const count = Array.isArray(data.triggered) ? data.triggered.length : 0;
        setMessage(
          `Prüfung um ${String(data.berlinHour).padStart(2, "0")}:00 (${data.berlinDate}, Berlin) – ${count} Impuls(e) ausgelöst. Seite neu laden für das Protokoll.`,
        );
        window.setTimeout(() => window.location.reload(), 800);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Netzwerkfehler");
      }
    });
  };

  return (
    <div className="space-y-3">
      <Button type="button" onClick={run} disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Prüfung läuft…
          </>
        ) : (
          <>
            <Play className="h-4 w-4" />
            Impuls-Prüfung jetzt manuell anstoßen
          </>
        )}
      </Button>
      {message ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ImpulseSettings({
  impulses,
  logs,
}: {
  impulses: JourneyImpulse[];
  logs: ImpulseLogWithBooking[];
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-5 lg:grid-cols-1">
        {impulses.length === 0 ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Noch keine Impulse in der Datenbank. Bitte{" "}
            <code className="rounded bg-white px-1">supabase/migration_step9.sql</code>{" "}
            und{" "}
            <code className="rounded bg-white px-1">
              supabase/migration_impulse_timing.sql
            </code>{" "}
            ausführen – oder unten einen neuen Impuls anlegen.
          </p>
        ) : (
          impulses.map((impulse) => (
            <ImpulseCard key={impulse.id} impulse={impulse} />
          ))
        )}
        <CreateImpulseCard />
      </div>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
            Versand-Protokoll
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Die letzten 20 ausgelösten Reise-Impulse (Push / E-Mail).
          </p>
        </div>

        <ManualRunButton />

        {logs.length === 0 ? (
          <p className="text-sm text-slate-500">Noch keine Versände protokolliert.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-2 py-2 font-semibold">Zeit</th>
                  <th className="px-2 py-2 font-semibold">Buchung</th>
                  <th className="px-2 py-2 font-semibold">Impuls</th>
                  <th className="px-2 py-2 font-semibold">Push</th>
                  <th className="px-2 py-2 font-semibold">E-Mail</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100">
                    <td className="whitespace-nowrap px-2 py-2.5 text-slate-700">
                      {formatDateDe(log.sent_at)}
                      <span className="ml-1 text-xs text-slate-400">
                        {new Date(log.sent_at).toLocaleTimeString("de-DE", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Europe/Berlin",
                        })}
                      </span>
                    </td>
                    <td className="px-2 py-2.5">
                      <span className="font-semibold text-slate-900">
                        {log.bookings?.booking_number ?? "–"}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {log.bookings?.customer_name ?? ""}
                      </span>
                    </td>
                    <td className="px-2 py-2.5 font-mono text-xs text-slate-700">
                      {log.trigger_key}
                    </td>
                    <td className="px-2 py-2.5">
                      {log.push_sent ? "ja" : "nein"}
                    </td>
                    <td className="px-2 py-2.5">
                      {log.email_sent ? "ja" : "nein"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
