"use client";

import {
  replyToDamageReportAction,
  submitDamageReportAction,
  type DamageChatActionState,
  type DamageReportActionState,
} from "@/app/dashboard/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import {
  DAMAGE_REPORT_KINDS,
  DAMAGE_REPORT_STATUSES,
  RENTER_DAMAGE_REPORT_KINDS,
  type DamageReportKind,
  type DamageReportMessage,
  type DamageReportWithMessages,
} from "@/types/database";
import { Camera, ClipboardList, MessageCircle } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const emptyState: DamageReportActionState = {};
const emptyChat: DamageChatActionState = {};

function kindLabel(kind: DamageReportKind): string {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

function statusLabel(status: DamageReportWithMessages["status"]): string {
  return (
    DAMAGE_REPORT_STATUSES.find((item) => item.value === status)?.label ?? status
  );
}

function formatBerlin(iso: string): string {
  return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
}

export function DamageReportPanel({
  reports,
}: {
  reports: DamageReportWithMessages[];
}) {
  const router = useRouter();
  const [kind, setKind] = useState<DamageReportKind>("vorschaden");
  const [preview, setPreview] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(reports[0]?.id ?? null);
  const [state, formAction, isPending] = useActionState(
    submitDamageReportAction,
    emptyState,
  );

  useEffect(() => {
    if (state.success) {
      setPreview(null);
      router.refresh();
    }
  }, [state.success, router]);

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
            <Camera className="h-5 w-5" />
          </span>
          <div>
            <CardTitle>Schaden-Chat</CardTitle>
            <CardDescription>
              Vorschaden bei Abfahrt oder Schaden unterwegs – mit Foto starten,
              danach per Chat mit CarWo nachreichen.
            </CardDescription>
          </div>
        </div>

        <form action={formAction} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {RENTER_DAMAGE_REPORT_KINDS.map((item) => (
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
                setPreview(URL.createObjectURL(file));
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
            {isPending ? "Senden…" : "Chat mit Foto starten"}
          </Button>
        </form>
      </Card>

      {reports.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
            Deine Schaden-Chats
          </h2>
          <ul className="space-y-3">
            {reports.map((report) => {
              const open = openId === report.id;
              const closed = report.status === "geschlossen";
              return (
                <li key={report.id}>
                  <Card className="overflow-hidden p-0">
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : report.id)}
                      className="flex w-full gap-3 p-3 text-left"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={report.photo_url}
                        alt=""
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone="accent">{kindLabel(report.kind)}</Badge>
                          <Badge tone={closed ? "neutral" : "warning"}>
                            {statusLabel(report.status)}
                          </Badge>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-sm font-medium text-carwo-ink">
                          {report.note}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <MessageCircle className="h-3.5 w-3.5" />
                          {report.messages.length} Nachricht
                          {report.messages.length === 1 ? "" : "en"} ·{" "}
                          {formatBerlin(report.created_at)}
                        </p>
                      </div>
                    </button>

                    {open ? (
                      <div className="space-y-3 border-t border-carwo-border bg-slate-50 px-3 py-3">
                        <Thread messages={report.messages} />
                        {closed ? (
                          <p className="rounded-2xl bg-white px-3 py-2 text-sm text-slate-600">
                            Vorgang geschlossen
                            {report.closed_at
                              ? ` am ${formatBerlin(report.closed_at)}`
                              : ""}
                            .
                          </p>
                        ) : (
                          <ReplyForm reportId={report.id} />
                        )}
                      </div>
                    ) : null}
                  </Card>
                </li>
              );
            })}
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

function Thread({ messages }: { messages: DamageReportMessage[] }) {
  return (
    <ul className="space-y-2">
      {messages.map((message) => {
        const fromStaff = message.author_role === "mitarbeiter";
        return (
          <li
            key={message.id}
            className={cn("flex", fromStaff ? "justify-start" : "justify-end")}
          >
            <div
              className={cn(
                "max-w-[92%] rounded-2xl px-3 py-2 text-sm",
                fromStaff
                  ? "bg-white text-carwo-ink ring-1 ring-carwo-border"
                  : "bg-carwo-ink text-white",
              )}
            >
              <p
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-[0.12em]",
                  fromStaff ? "text-slate-500" : "text-carwo-yellow",
                )}
              >
                {fromStaff ? "CarWo" : "Du"} · {formatBerlin(message.created_at)}
              </p>
              {message.body.trim() ? (
                <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                  {message.body}
                </p>
              ) : null}
              {message.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={message.photo_url}
                  alt="Schadenfoto"
                  className="mt-2 max-h-48 w-full rounded-xl object-cover"
                />
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ReplyForm({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    replyToDamageReportAction,
    emptyChat,
  );

  useEffect(() => {
    if (state.success) {
      setPreview(null);
      router.refresh();
    }
  }, [state.success, router]);

  return (
    <form action={formAction} className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-carwo-border">
      <input type="hidden" name="report_id" value={reportId} />
      <label className="flex w-full flex-col gap-1 text-sm text-slate-700">
        <span className="font-medium text-carwo-ink">Antwort an CarWo</span>
        <textarea
          name="body"
          rows={2}
          disabled={isPending}
          placeholder="Weitere Infos oder Fragen…"
          className="min-h-20 w-full rounded-2xl border border-carwo-border bg-white px-3 py-2 text-base text-carwo-ink placeholder:text-slate-400 focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35 disabled:opacity-50"
        />
      </label>
      <label className="block text-sm text-slate-700">
        <span className="font-medium text-carwo-ink">Foto (optional)</span>
        <input
          name="photo"
          type="file"
          accept="image/*"
          capture="environment"
          disabled={isPending}
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview(file ? URL.createObjectURL(file) : null);
          }}
          className="mt-1 block w-full rounded-2xl border border-dashed border-carwo-border bg-slate-50 px-3 py-2 text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-carwo-yellow file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-carwo-ink"
        />
      </label>
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Vorschau" className="h-28 w-full rounded-xl object-cover" />
      ) : null}
      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
          {state.success}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Senden…" : "Nachricht senden"}
      </Button>
    </form>
  );
}
