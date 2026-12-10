"use client";

import { buildBookingQuery } from "@/lib/booking/params";
import { formatEuroExact } from "@/lib/booking/pricing";
import type { Vehicle } from "@/types/database";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type VehicleLite = Pick<
  Vehicle,
  | "id"
  | "name"
  | "main_image_url"
  | "sleeping_places"
  | "seats_with_belt"
  | "transmission"
  | "fuel_type"
>;

type VehiclePickerProps = {
  category: string;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  vehicles: VehicleLite[];
  baseTotal: number | null;
  dailyRate: number | null;
  days: number;
  seasonal: boolean;
  embed?: boolean;
};

export function VehiclePicker({
  category,
  start,
  end,
  startTime,
  endTime,
  vehicles,
  baseTotal,
  dailyRate,
  days,
  seasonal,
  embed = false,
}: VehiclePickerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState(vehicles[0]?.id ?? "");

  function continueExtras() {
    if (!selected) return;
    const qs = buildBookingQuery({
      category: category as never,
      start,
      end,
      startTime,
      endTime,
      vehicleId: selected,
      embed,
    });
    startTransition(() => {
      router.push(`/buchen/extras?${qs}`);
    });
  }

  if (vehicles.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
        <p className="text-sm font-medium text-slate-700">
          In diesem Zeitraum ist kein Fahrzeug frei.
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Zeitraum anpassen oder andere Kategorie wählen.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm shadow-slate-900/5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Mietpreis {seasonal ? "(Saison)" : ""}
        </p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-carwo-ink">
          {baseTotal == null ? "auf Anfrage" : formatEuroExact(baseTotal)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {days > 0
            ? dailyRate == null
              ? `${days} Tage`
              : `${days} × ca. ${formatEuroExact(dailyRate)}`
            : "Zeitraum prüfen"}
        </p>
      </div>

      <ul className="space-y-3">
        {vehicles.map((vehicle) => {
          const active = selected === vehicle.id;
          return (
            <li key={vehicle.id}>
              <button
                type="button"
                onClick={() => setSelected(vehicle.id)}
                className={[
                  "flex w-full gap-4 rounded-2xl border p-3 text-left transition",
                  active
                    ? "border-carwo-ink bg-white ring-2 ring-carwo-yellow/50"
                    : "border-slate-200/80 bg-white hover:border-slate-300",
                ].join(" ")}
              >
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {vehicle.main_image_url ? (
                    <Image
                      src={vehicle.main_image_url}
                      alt={vehicle.name}
                      fill
                      className="object-cover"
                      sizes="112px"
                      unoptimized
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-carwo-ink">{vehicle.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {[
                      vehicle.sleeping_places != null
                        ? `${vehicle.sleeping_places} Schlafplätze`
                        : null,
                      vehicle.seats_with_belt != null
                        ? `${vehicle.seats_with_belt} Sitzplätze`
                        : null,
                      vehicle.transmission,
                      vehicle.fuel_type,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <span
                  className={[
                    "mt-1 h-4 w-4 shrink-0 rounded-full border-2",
                    active
                      ? "border-carwo-ink bg-carwo-yellow"
                      : "border-slate-300",
                  ].join(" ")}
                  aria-hidden
                />
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        disabled={!selected || pending}
        onClick={continueExtras}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-carwo-ink px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {pending ? "Weiter…" : "Extras wählen »"}
      </button>
    </div>
  );
}
