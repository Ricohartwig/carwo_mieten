"use client";

import { updateDamageReportStatusAction } from "@/app/admin/(panel)/damage-reports/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { DamageReportWithRelations } from "@/lib/admin/data";
import {
  DAMAGE_REPORT_KINDS,
  DAMAGE_REPORT_STATUSES,
  type DamageReportStatus,
} from "@/types/database";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

function kindLabel(kind: string) {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

export function DamageReportList({
  reports,
}: {
  reports: DamageReportWithRelations[];
}) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (reports.length === 0) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-600">
        Noch keine Schadenmeldungen.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {reports.map((report) => (
        <li
          key={report.id}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="grid gap-4 p-4 md:grid-cols-[160px_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={report.photo_url}
              alt=""
              className="h-40 w-full rounded-xl object-cover md:h-full"
            />
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap gap-2">
                <Badge tone="accent">{kindLabel(report.kind)}</Badge>
                <Badge tone={report.status === "neu" ? "warning" : "neutral"}>
                  {DAMAGE_REPORT_STATUSES.find((s) => s.value === report.status)
                    ?.label ?? report.status}
                </Badge>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {report.bookings?.booking_number ?? "Buchung"} ·{" "}
                {report.bookings?.customer_name ?? "–"}
              </p>
              <p className="text-sm text-slate-600">
                {report.vehicles?.name ?? "Fahrzeug"}
                {report.vehicles?.license_plate
                  ? ` · ${report.vehicles.license_plate}`
                  : ""}
              </p>
              <p className="text-sm leading-relaxed text-slate-800">{report.note}</p>
              <p className="text-xs text-slate-500">
                {new Date(report.created_at).toLocaleString("de-DE", {
                  timeZone: "Europe/Berlin",
                })}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {DAMAGE_REPORT_STATUSES.map((status) => (
                  <Button
                    key={status.value}
                    type="button"
                    size="md"
                    variant={
                      report.status === status.value ? "primary" : "secondary"
                    }
                    disabled={pending && pendingId === report.id}
                    onClick={() => {
                      setPendingId(report.id);
                      startTransition(async () => {
                        await updateDamageReportStatusAction(
                          report.id,
                          status.value as DamageReportStatus,
                        );
                        router.refresh();
                        setPendingId(null);
                      });
                    }}
                  >
                    {status.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
