"use client";

import {
  replyAsStaffToDamageReportAction,
  updateDamageReportStatusAction,
  type DamageAdminState,
} from "@/app/admin/(panel)/damage-reports/actions";
import { CloseDamageButton } from "@/components/admin/CloseDamageButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { DamageReportWithRelations } from "@/lib/admin/data";
import { cn } from "@/lib/utils/cn";
import {
  DAMAGE_REPORT_KINDS,
  DAMAGE_REPORT_STATUSES,
  type DamageReportMessage,
  type DamageReportStatus,
} from "@/types/database";
import { ChevronDown, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";

const emptyReply: DamageAdminState = {};

function kindLabel(kind: string) {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

function statusLabel(status: string) {
  return (
    DAMAGE_REPORT_STATUSES.find((item) => item.value === status)?.label ??
    status
  );
}

function formatBerlin(iso: string): string {
  return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
}

function formatBerlinDate(iso: string): string {
  return new Date(iso).toLocaleDateString("de-DE", {
    timeZone: "Europe/Berlin",
  });
}

function notePreview(note: string, max = 72): string {
  const text = note.trim().replace(/\s+/g, " ");
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

export function DamageReportList({
  reports,
}: {
  reports: DamageReportWithRelations[];
}) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [flash, setFlash] = useState<string | null>(null);

  if (reports.length === 0) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-600">
        Noch keine Schadenmeldungen.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {flash ? (
        <p
          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          role="status"
        >
          {flash}
        </p>
      ) : null}

      <p className="text-xs text-slate-500">
        {reports.length} Schäden · Zeile antippen für Details, Chat und
        Aktionen
      </p>

      <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {reports.map((report, index) => {
          const closed = report.status === "geschlossen";
          const open = openId === report.id;
          return (
            <li
              key={report.id}
              className={cn(
                index > 0 ? "border-t border-slate-100" : null,
                open ? "bg-slate-50/70" : null,
              )}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() =>
                  setOpenId((current) =>
                    current === report.id ? null : report.id,
                  )
                }
                className="flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-slate-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.photo_url}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="accent">{kindLabel(report.kind)}</Badge>
                    <Badge
                      tone={
                        report.status === "neu"
                          ? "warning"
                          : closed
                            ? "neutral"
                            : "success"
                      }
                    >
                      {statusLabel(report.status)}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <MessageSquare className="h-3 w-3" />
                      {report.messages.length}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                    {report.vehicles?.name ?? "Fahrzeug"}
                    {report.vehicles?.license_plate
                      ? ` · ${report.vehicles.license_plate}`
                      : ""}
                    {" · "}
                    {report.bookings?.booking_number ?? "Buchung"}
                  </p>
                  <p className="truncate text-xs text-slate-600">
                    {report.bookings?.customer_name ?? "–"} ·{" "}
                    {formatBerlinDate(report.created_at)}
                    {report.note ? ` · ${notePreview(report.note)}` : ""}
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform",
                    open ? "rotate-180" : null,
                  )}
                />
              </button>

              {open ? (
                <div className="space-y-3 border-t border-slate-100 px-3 pb-3 pt-2">
                  <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.photo_url}
                      alt=""
                      className="h-36 w-full rounded-xl object-cover"
                    />
                    <div className="min-w-0 space-y-2">
                      <p className="text-sm leading-snug text-slate-800">
                        {report.note}
                      </p>
                      <p className="text-xs text-slate-500">
                        Erstellt {formatBerlin(report.created_at)}
                        {report.closed_at
                          ? ` · behoben ${formatBerlin(report.closed_at)}${
                              report.closed_by_email
                                ? ` von ${report.closed_by_email}`
                                : ""
                            }`
                          : ""}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {DAMAGE_REPORT_STATUSES.filter(
                          (status) => status.value !== "geschlossen",
                        ).map((status) => (
                          <Button
                            key={status.value}
                            type="button"
                            size="md"
                            variant={
                              report.status === status.value
                                ? "primary"
                                : "secondary"
                            }
                            disabled={
                              closed || (pending && pendingId === report.id)
                            }
                            onClick={() => {
                              setPendingId(report.id);
                              startTransition(async () => {
                                const result =
                                  await updateDamageReportStatusAction(
                                    report.id,
                                    status.value as DamageReportStatus,
                                  );
                                setFlash(
                                  result.success ?? result.error ?? null,
                                );
                                router.refresh();
                                setPendingId(null);
                              });
                            }}
                          >
                            {status.label}
                          </Button>
                        ))}
                        <CloseDamageButton
                          reportId={report.id}
                          closed={closed}
                          onResult={(message) => setFlash(message)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                      Chat ({report.messages.length})
                    </h3>
                    <AdminThread messages={report.messages} />
                    {closed ? (
                      <div className="space-y-2">
                        <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                          <p className="font-medium text-slate-900">
                            Audit · Behoben
                          </p>
                          <dl className="mt-1.5 grid gap-1 sm:grid-cols-2">
                            <div>
                              <dt className="text-[11px] uppercase tracking-wide text-slate-500">
                                Zeitpunkt
                              </dt>
                              <dd>
                                {report.closed_at
                                  ? formatBerlin(report.closed_at)
                                  : "–"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] uppercase tracking-wide text-slate-500">
                                Admin
                              </dt>
                              <dd>{report.closed_by_email ?? "–"}</dd>
                            </div>
                            <div className="sm:col-span-2">
                              <dt className="text-[11px] uppercase tracking-wide text-slate-500">
                                Schadenrechnung
                              </dt>
                              <dd>
                                {report.invoice_confirmed_at
                                  ? `Bestätigt ${formatBerlin(report.invoice_confirmed_at)}${
                                      report.invoice_confirmed_by_email
                                        ? ` · ${report.invoice_confirmed_by_email}`
                                        : ""
                                    }`
                                  : "–"}
                              </dd>
                            </div>
                          </dl>
                        </div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                          <p className="font-medium text-slate-900">
                            Abschluss-Zusammenfassung
                          </p>
                          <pre className="mt-1.5 max-h-40 overflow-auto whitespace-pre-wrap text-xs text-slate-700">
                            {report.closed_summary ?? "–"}
                          </pre>
                        </div>
                      </div>
                    ) : (
                      <StaffReplyForm reportId={report.id} />
                    )}
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AdminThread({ messages }: { messages: DamageReportMessage[] }) {
  if (messages.length === 0) {
    return (
      <p className="text-sm text-slate-500">Noch keine Chat-Nachrichten.</p>
    );
  }

  return (
    <ul className="max-h-72 space-y-2 overflow-y-auto">
      {messages.map((message) => {
        const fromStaff = message.author_role === "mitarbeiter";
        return (
          <li
            key={message.id}
            className={cn("flex", fromStaff ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[92%] rounded-2xl px-3 py-2 text-sm shadow-sm",
                fromStaff
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-900 ring-1 ring-slate-200",
              )}
            >
              <p
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-[0.12em]",
                  fromStaff ? "text-amber-300" : "text-slate-500",
                )}
              >
                {fromStaff ? "Mitarbeiter" : "Mieter"} ·{" "}
                {formatBerlin(message.created_at)}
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
                  className="mt-2 max-h-52 w-full rounded-xl object-cover"
                />
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function StaffReplyForm({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    replyAsStaffToDamageReportAction,
    emptyReply,
  );

  useEffect(() => {
    if (state.success) {
      setPreview(null);
      router.refresh();
    }
  }, [state.success, router]);

  return (
    <form
      action={formAction}
      className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
    >
      <input type="hidden" name="report_id" value={reportId} />
      <label className="flex w-full flex-col gap-1 text-sm text-slate-700">
        <span className="font-medium text-slate-900">Antwort an Mieter</span>
        <textarea
          name="body"
          rows={2}
          disabled={isPending}
          placeholder="Rückfrage, Hinweis oder Status…"
          className="min-h-16 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300/40 disabled:opacity-50"
        />
      </label>
      <label className="block text-sm text-slate-700">
        <span className="font-medium text-slate-900">Foto (optional)</span>
        <input
          name="photo"
          type="file"
          accept="image/*"
          disabled={isPending}
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview(file ? URL.createObjectURL(file) : null);
          }}
          className="mt-1 block w-full rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-amber-400 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-900"
        />
      </label>
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="Vorschau"
          className="h-28 w-full rounded-xl object-cover"
        />
      ) : null}
      {state.error ? (
        <p
          className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700"
          role="alert"
        >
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
        {isPending ? "Senden…" : "Antwort senden"}
      </Button>
    </form>
  );
}
