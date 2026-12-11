"use client";

import { completeVehicleInspectionAction } from "@/app/admin/(panel)/vehicles/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  formatInspectionDueHint,
  type VehicleInspectionItem,
} from "@/lib/admin/vehicle-inspections";
import { formatDateDe } from "@/lib/utils/format";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  openItems: VehicleInspectionItem[];
  allItems: VehicleInspectionItem[];
};

function statusBadge(item: VehicleInspectionItem) {
  switch (item.status) {
    case "overdue":
      return <Badge tone="warning">Überfällig</Badge>;
    case "missing":
      return <Badge tone="warning">Nicht erfasst</Badge>;
    case "warn":
      return <Badge tone="accent">Bald fällig</Badge>;
    default:
      return <Badge tone="success">OK</Badge>;
  }
}

export function WorkshopInspectionsPanel({ openItems, allItems }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const rows = showAll ? allItems : openItems;

  function markDone(item: VehicleInspectionItem) {
    const key = `${item.vehicleId}:${item.kind}`;
    setError(null);
    setMessage(null);
    setBusyKey(key);
    startTransition(async () => {
      const result = await completeVehicleInspectionAction(
        item.vehicleId,
        item.kind,
      );
      setBusyKey(null);
      if (result.error) {
        setError(result.error);
        return;
      }
      setMessage(
        `${item.label} für ${item.vehicleName}: ${result.success ?? "gespeichert"}`,
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {openItems.length === 0
            ? "Keine offenen Prüfungen – alles im grünen Bereich."
            : `${openItems.length} offene Arbeit${openItems.length === 1 ? "" : "en"} (Warnung / überfällig / nicht erfasst).`}
        </p>
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="text-sm font-semibold text-amber-800 underline-offset-2 hover:underline"
        >
          {showAll ? "Nur offene zeigen" : "Alle Prüfungen zeigen"}
        </button>
      </div>

      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {message}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
          Keine Einträge.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Fahrzeug</th>
                <th className="px-4 py-3 font-semibold">Arbeit</th>
                <th className="px-4 py-3 font-semibold">Zuletzt</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Hinweis</th>
                <th className="px-4 py-3 font-semibold">Aktion</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => {
                const key = `${item.vehicleId}:${item.kind}`;
                return (
                  <tr
                    key={key}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/vehicles/${item.vehicleId}`}
                        className="font-semibold text-slate-900 underline-offset-2 hover:underline"
                      >
                        {item.vehicleName}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {[item.internalNumber, item.licensePlate]
                          .filter(Boolean)
                          .join(" · ") || "–"}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {item.label}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-700">
                      {item.lastDone ? formatDateDe(item.lastDone) : "–"}
                    </td>
                    <td className="px-4 py-3">{statusBadge(item)}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatInspectionDueHint(item)}
                    </td>
                    <td className="px-4 py-3">
                      {item.status === "ok" ? (
                        <span className="text-xs text-slate-400">–</span>
                      ) : (
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={isPending && busyKey === key}
                          onClick={() => markDone(item)}
                        >
                          {isPending && busyKey === key
                            ? "…"
                            : "Heute erledigt"}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
