"use client";

import { Modal } from "@/components/ui/Modal";
import {
  formatInspectionDueHint,
  type VehicleInspectionItem,
} from "@/lib/admin/vehicle-inspections";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "carwo-inspection-overdue-dismissed";

type Props = {
  items: VehicleInspectionItem[];
};

export function InspectionOverduePopup({ items }: Props) {
  const signature = useMemo(
    () =>
      items
        .map((item) => `${item.vehicleId}:${item.kind}:${item.status}`)
        .sort()
        .join("|"),
    [items],
  );

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (items.length === 0 || !signature) {
      setOpen(false);
      return;
    }
    try {
      const dismissed = window.sessionStorage.getItem(STORAGE_KEY);
      setOpen(dismissed !== signature);
    } catch {
      setOpen(true);
    }
  }, [items.length, signature]);

  function dismiss() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, signature);
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  if (items.length === 0) return null;

  const preview = items.slice(0, 6);
  const rest = items.length - preview.length;

  return (
    <Modal
      open={open}
      onClose={dismiss}
      title="Achtung überfällig"
      className="max-w-lg border-rose-200"
    >
      <div className="space-y-4">
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-900">
          Achtung überfällig – {items.length} Prüfung
          {items.length === 1 ? "" : "en"} müssen erledigt oder erfasst werden.
        </p>
        <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
          {preview.map((item) => (
            <li
              key={`${item.vehicleId}:${item.kind}`}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <p className="font-semibold text-slate-900">
                {item.vehicleName} · {item.label}
              </p>
              <p className="text-xs text-slate-600">
                {formatInspectionDueHint(item)}
              </p>
            </li>
          ))}
        </ul>
        {rest > 0 ? (
          <p className="text-xs text-slate-500">+ {rest} weitere …</p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/werkstatt"
            onClick={dismiss}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white"
          >
            Zur Werkstatt-Tabelle
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800"
          >
            Später erinnern
          </button>
        </div>
      </div>
    </Modal>
  );
}
