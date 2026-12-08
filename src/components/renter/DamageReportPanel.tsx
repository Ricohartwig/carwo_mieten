"use client";

import {
  submitDamageReportAction,
  type DamageReportActionState,
} from "@/app/dashboard/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import {
  DAMAGE_REPORT_KINDS,
  DAMAGE_REPORT_STATUSES,
  type DamageReport,
  type DamageReportKind,
} from "@/types/database";
import { Camera, ClipboardList } from "lucide-react";
import { useActionState, useState } from "react";

const emptyState: DamageReportActionState = {};

function kindLabel(kind: DamageReportKind): string {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

function statusLabel(status: DamageReport["status"]): string {
  return (
    DAMAGE_REPORT_STATUSES.find((item) => item.value === status)?.label ?? status
  );
}

export function DamageReportPanel({
  reports,
}: {
  reports: DamageReport[];
}) {
  const [kind, setKind] = useState<DamageReportKind>("vorschaden");
  const [preview, setPreview] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    submitDamageReportAction,
    emptyState,
  );

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
            <Camera className="h-5 w-5" />
          </span>
          <div>
            <CardTitle>Schaden melden</CardTitle>
            <CardDescription>
              Vorschaden bei Abfahrt oder Schaden unterwegs – mit Foto und kurzer
              Notiz. Zeitstempel speichern wir automatisch.
            </CardDescription>
          </div>
        </div>

        <form action={formAction} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {DAMAGE_REPORT_KINDS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setKind(item.value)}
                className={cn(
                  "min-h-12 rounded-2xl border px-3 text-left text-sm font-semibold",
                  kind === item.value
                    ? "border-carwo-ink bg-carwo-ink text-white"
                    : "border-carwo-border bg-white text-carwo-ink",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <input type="hidden" name="kind" value={kind} />

          <label className="flex w-full flex-col gap-1.5 text-[15px] text-slate-700">
            <span className="font-medium text-carwo-ink">Kurzbeschreibung</span>
            <textarea
              name="note"
              rows={3}
              required
              disabled={isPending}
              placeholder="z. B. Kratzer am Heckstoßfänger rechts…"
              className="min-h-24 w-full rounded-2xl border border-carwo-border bg-white px-4 py-3 text-base text-carwo-ink placeholder:text-slate-400 focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35 disabled:opacity-50"
            />
          </label>

          <label className="flex w-full flex-col gap-1.5 text-[15px] text-slate-700">
            <span className="font-medium text-carwo-ink">Foto (Kamera oder Galerie)</span>
            <input
              name="photo"
              type="file"
              accept="image/*"
              capture="environment"
              required
              disabled={isPending}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) {
                  setPreview(null);
                  return;
                }
                const url = URL.createObjectURL(file);
                setPreview(url);
              }}
              className="block w-full rounded-2xl border border-dashed border-carwo-border bg-slate-50 px-3 py-3 text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-carwo-yellow file:px-3 file:py-2 file:text-sm file:font-semibold file:text-carwo-ink"
            />
          </label>

          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Vorschau"
              className="h-40 w-full rounded-2xl object-cover"
            />
          ) : null}

          {state.error ? (
            <p className="rounded-2xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
              {state.error}
            </p>
          ) : null}
          {state.success ? (
            <p
              className="rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
              role="status"
            >
              {state.success}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={isPending}>
            {isPending ? "Senden…" : "Meldung mit Foto senden"}
          </Button>
        </form>
      </Card>

      {reports.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
            Deine Meldungen
          </h2>
          <ul className="space-y-2">
            {reports.map((report) => (
              <li key={report.id}>
                <Card className="flex gap-3 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={report.photo_url}
                    alt=""
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="accent">{kindLabel(report.kind)}</Badge>
                      <Badge tone="neutral">{statusLabel(report.status)}</Badge>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm font-medium text-carwo-ink">
                      {report.note}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(report.created_at).toLocaleString("de-DE", {
                        timeZone: "Europe/Berlin",
                      })}
                    </p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <ClipboardList className="h-4 w-4" />
          Noch keine Schadenmeldungen für diese Vermietung.
        </p>
      )}
    </div>
  );
}
