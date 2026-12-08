"use client";

import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import type { Vehicle } from "@/types/database";
import { Droplet, Fuel, Gauge } from "lucide-react";

function hasFuelTireData(vehicle: Vehicle): boolean {
  return Boolean(
    vehicle.fuel_type ||
      vehicle.fuel_cap_side ||
      vehicle.tire_pressure_front_bar != null ||
      vehicle.tire_pressure_rear_bar != null,
  );
}

function formatBar(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "–";
  return `${Number(value).toLocaleString("de-DE", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} bar`;
}

export function FuelTireCard({
  vehicle,
  className,
  compact = false,
}: {
  vehicle: Vehicle;
  className?: string;
  compact?: boolean;
}) {
  if (!hasFuelTireData(vehicle)) return null;

  return (
    <Card
      className={cn(
        "overflow-hidden border-carwo-ink bg-carwo-ink p-0 text-white",
        className,
      )}
    >
      <div className={cn("space-y-4", compact ? "p-4" : "p-5")}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
              An der Zapfsäule
            </p>
            <h2
              className={cn(
                "mt-1 font-semibold tracking-tight text-white",
                compact ? "text-lg" : "text-xl",
              )}
            >
              Tank &amp; Reifen
            </h2>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-carwo-yellow text-carwo-ink">
            <Fuel className="h-5 w-5" />
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-white/8 px-3 py-3 ring-1 ring-white/10">
            <div className="flex items-center gap-2 text-carwo-yellow">
              <Droplet className="h-4 w-4" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Kraftstoff
              </p>
            </div>
            <p
              className={cn(
                "mt-2 font-semibold leading-snug text-white",
                compact ? "text-base" : "text-lg",
              )}
            >
              {vehicle.fuel_type ?? "noch nicht hinterlegt"}
            </p>
          </div>
          <div className="rounded-2xl bg-white/8 px-3 py-3 ring-1 ring-white/10">
            <div className="flex items-center gap-2 text-carwo-yellow">
              <Fuel className="h-4 w-4" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Tankdeckel
              </p>
            </div>
            <p
              className={cn(
                "mt-2 font-semibold capitalize text-white",
                compact ? "text-base" : "text-lg",
              )}
            >
              {vehicle.fuel_cap_side ?? "–"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-carwo-yellow px-3 py-3 text-carwo-ink">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Vorderachse
              </p>
            </div>
            <p
              className={cn(
                "mt-2 font-extrabold tabular-nums tracking-tight",
                compact ? "text-xl" : "text-2xl",
              )}
            >
              {formatBar(vehicle.tire_pressure_front_bar)}
            </p>
          </div>
          <div className="rounded-2xl bg-carwo-yellow px-3 py-3 text-carwo-ink">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Hinterachse
              </p>
            </div>
            <p
              className={cn(
                "mt-2 font-extrabold tabular-nums tracking-tight",
                compact ? "text-xl" : "text-2xl",
              )}
            >
              {formatBar(vehicle.tire_pressure_rear_bar)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

export { hasFuelTireData };
