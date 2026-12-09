"use client";

import {
  addReturnDamageAction,
  completeReturnAction,
  type ReturnActionState,
} from "@/app/admin/(panel)/bookings/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import type { DamageReportWithRelations } from "@/lib/admin/data";
import { formatDateDe } from "@/lib/utils/format";
import { Camera, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";

const emptyState: ReturnActionState = {};

type Props = {
  bookingId: string;
  vehicleId: string;
  returnedAt: string | null;
  damages: DamageReportWithRelations[];
};

function formatBerlin(iso: string): string {
  return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
}

export function ReturnHandoverPanel({
  bookingId,
  vehicleId,
  returnedAt,
  damages,
}: Props) {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [completeFlash, setCompleteFlash] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [state, formAction, isPending] = useActionState(
    addReturnDamageAction,
    emptyState,
  );

  useEffect(() => {
    if (state.success) {
      setPreview(null);
      router.refresh();
    }
  }, [state.success, router]);

  const openDamages = damages.filter((d) => d.status !== "geschlossen");

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>Rücknahme</CardTitle>
          <p className="mt-1 text-sm text-slate-600">
            Foto und kurze Beschreibung reichen. Ausführliches Protokoll kommt
            später. Offene Schäden blockieren den Abschluss nicht.
          </p>
        </div>
        {returnedAt ? (
          <Badge tone="success">
            Abgeschlossen {formatBerlin(returnedAt)}
          </Badge>
        ) : (
          <Badge tone="warning">Noch offen</Badge>
        )}
      </div>

      <form action={formAction} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <input type="hidden" name="booking_id" value={bookingId} />
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Camera className="h-4 w-4 text-amber-600" />
          Schaden dokumentieren
        </p>
        <label className="flex w-full flex-col gap-1 text-sm text-slate-700">
          <span className="font-medium text-slate-900">Beschreibung</span>
          <textarea
            name="note"
            rows={3}
            required
            disabled={isPending}
            placeholder="Wo / was ist beschädigt?"
            className="min-h-24 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300/40 disabled:opacity-50"
          />
        </label>
        <label className="block text-sm text-slate-700">
          <span className="font-medium text-slate-900">Foto</span>
          <input
            name="photo"
            type="file"
            accept="image/*"
            capture="environment"
            required
            disabled={isPending}
            onChange={(event) => {
              const file = event.target.files?.[0];
              setPreview(file ? URL.createObjectURL(file) : null);
            }}
            className="mt-1 block w-full rounded-2xl border border-dashed border-slate-300 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-amber-400 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-900"
          />
        </label>
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Vorschau"
            className="h-36 w-full rounded-xl object-cover"
          />
        ) : null}
        {state.error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p
            className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            role="status"
          >
            {state.success}
          </p>
        ) : null}
        <Button type="submit" disabled={isPending}>
          {isPending ? "Speichern…" : "Schaden speichern"}
        </Button>
      </form>

      {damages.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Schäden zu dieser Vermietung ({openDamages.length} offen)
          </h3>
          <ul className="space-y-2">
            {damages.map((damage) => (
              <li
                key={damage.id}
                className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={damage.photo_url}
                  alt=""
                  className="h-16 w-16 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      tone={
                        damage.status === "geschlossen" ? "neutral" : "warning"
                      }
                    >
                      {damage.status === "geschlossen" ? "Behoben" : "Offen"}
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {formatDateDe(damage.created_at.slice(0, 10))}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-800">{damage.note}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href="/admin/damage-reports"
            className="inline-block text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
          >
            Zum Schaden-Chat →
          </Link>
        </div>
      ) : (
        <p className="text-sm text-slate-600">Noch keine Schäden erfasst.</p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
        <Button
          type="button"
          variant={returnedAt ? "secondary" : "primary"}
          disabled={Boolean(returnedAt) || pending}
          onClick={() => {
            setCompleteFlash(null);
            startTransition(async () => {
              const result = await completeReturnAction(bookingId);
              setCompleteFlash(result.success ?? result.error ?? null);
              router.refresh();
            });
          }}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {returnedAt ? "Rücknahme erledigt" : "Rücknahme abschließen"}
          </span>
        </Button>
        <Link
          href={`/admin/vehicles/${vehicleId}/history`}
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          Fahrzeughistorie öffnen
        </Link>
        {completeFlash ? (
          <p className="w-full text-sm text-emerald-800" role="status">
            {completeFlash}
          </p>
        ) : null}
      </div>
    </Card>
  );
}
