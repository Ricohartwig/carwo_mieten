"use client";

import { buildBookingQuery } from "@/lib/booking/params";
import { formatEuroExact } from "@/lib/booking/pricing";
import type { Vehicle } from "@/types/database";
import { ArrowRight } from "lucide-react";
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
      <div className="border border-dashed border-white/20 bg-white/5 px-5 py-10 text-center">
        <p className="text-sm font-medium text-slate-100">
          In diesem Zeitraum ist kein Fahrzeug frei.
        </p>
        <p className="mt-1 text-sm text-slate-400">
          Zeitraum anpassen oder andere Klasse wählen.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="border-b border-white/10 pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
          Mietpreis {seasonal ? "· Saison" : ""}
        </p>
        <p className="mt-1 text-3xl font-semibold tabular-nums text-white">
          {baseTotal == null ? "auf Anfrage" : formatEuroExact(baseTotal)}
        </p>
        <p className="mt-1 text-xs text-slate-400">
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
                  "flex w-full gap-4 overflow-hidden border p-0 text-left transition",
                  active
                    ? "border-carwo-yellow/80 bg-white/10"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25",
                ].join(" ")}
              >
                <div className="relative h-24 w-32 shrink-0 bg-slate-800 sm:h-28 sm:w-40">
                  {vehicle.main_image_url ? (
                    <Image
                      src={vehicle.main_image_url}
                      alt={vehicle.name}
                      fill
                      className="object-cover"
                      sizes="160px"
                      unoptimized
                    />
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white">{vehicle.name}</p>
                    <p className="mt-1 text-xs text-slate-400">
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
                      "h-4 w-4 shrink-0 rounded-full border-2",
                      active
                        ? "border-carwo-yellow bg-carwo-yellow"
                        : "border-slate-500",
                    ].join(" ")}
                    aria-hidden
                  />
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        disabled={!selected || pending}
        onClick={continueExtras}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-carwo-yellow px-5 text-base font-semibold text-carwo-ink transition hover:brightness-105 disabled:opacity-60"
      >
        {pending ? "Weiter…" : "Extras wählen"}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
