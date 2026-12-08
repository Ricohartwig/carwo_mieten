"use client";

import { formatCm, formatKg } from "@/lib/utils/format";
import type { Vehicle } from "@/types/database";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function FerryMeasureCard({ vehicle }: { vehicle: Vehicle }) {
  const rows = [
    { label: "Höhe", value: formatCm(vehicle.height_cm) },
    { label: "Länge", value: formatCm(vehicle.length_cm) },
    { label: "Breite", value: formatCm(vehicle.width_cm) },
    { label: "zGG", value: formatKg(vehicle.max_weight_kg) },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-carwo-ink text-white">
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link
          href="/dashboard/vehicle"
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl px-2 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Zurück
        </Link>
        <Image
          src="/carwo-logo-weiss.png"
          alt="CarWo"
          width={120}
          height={31}
          className="h-7 w-auto"
          priority
        />
      </div>

      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-4 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 landscape:gap-3 landscape:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-carwo-yellow">
            Fähre · Maut · Camping
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight landscape:text-xl">
            {vehicle.name}
          </h1>
          <p className="mt-2 inline-flex min-h-12 items-center rounded-2xl bg-carwo-yellow px-4 text-xl font-extrabold tracking-wide text-carwo-ink tabular-nums landscape:min-h-11 landscape:text-lg">
            {vehicle.license_plate?.trim() || "Kennzeichen folgt"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 landscape:grid-cols-4 landscape:gap-3">
          {rows.map((row) => (
            <div
              key={row.label}
              className="rounded-2xl bg-white px-4 py-5 text-carwo-ink landscape:py-4"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                {row.label}
              </p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight tabular-nums landscape:text-2xl">
                {row.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
