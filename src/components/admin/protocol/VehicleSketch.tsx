"use client";

import type { HandoverMarker, HandoverSketchView } from "@/types/handover";
import { cn } from "@/lib/utils/cn";

type Props = {
  view: HandoverSketchView;
  markers: HandoverMarker[];
  interactive?: boolean;
  onPlace?: (view: HandoverSketchView, xPct: number, yPct: number) => void;
};

/** Vereinfachte isometrische Skizze eines teilintegrierten Wohnmobils. */
export function VehicleSketch({
  view,
  markers,
  interactive = true,
  onPlace,
}: Props) {
  const title =
    view === "front_left"
      ? "Front · linke Seite · Dach"
      : "Heck · rechte Seite · Dach";

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </p>
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-slate-300 bg-gradient-to-br from-slate-100 to-slate-200",
          interactive ? "cursor-crosshair" : null,
        )}
        onClick={(event) => {
          if (!interactive || !onPlace) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const xPct = ((event.clientX - rect.left) / rect.width) * 100;
          const yPct = ((event.clientY - rect.top) / rect.height) * 100;
          onPlace(view, xPct, yPct);
        }}
      >
        <svg viewBox="0 0 360 220" className="h-auto w-full select-none">
          {view === "front_left" ? (
            <>
              <path
                d="M40 150 L90 110 L250 110 L300 150 L300 175 L40 175 Z"
                fill="#cbd5e1"
                stroke="#334155"
                strokeWidth="2"
              />
              <path
                d="M90 110 L120 70 L230 70 L250 110 Z"
                fill="#94a3b8"
                stroke="#334155"
                strokeWidth="2"
              />
              <path
                d="M55 150 L55 120 L90 110"
                fill="#e2e8f0"
                stroke="#334155"
                strokeWidth="2"
              />
              <rect
                x="70"
                y="125"
                width="36"
                height="28"
                rx="4"
                fill="#7dd3fc"
                stroke="#0369a1"
              />
              <circle cx="95" cy="175" r="16" fill="#1e293b" />
              <circle cx="250" cy="175" r="16" fill="#1e293b" />
              <text x="18" y="30" fill="#64748b" fontSize="12">
                Tippen = Schaden setzen
              </text>
            </>
          ) : (
            <>
              <path
                d="M60 150 L110 110 L270 110 L320 150 L320 175 L60 175 Z"
                fill="#cbd5e1"
                stroke="#334155"
                strokeWidth="2"
              />
              <path
                d="M110 110 L140 72 L250 72 L270 110 Z"
                fill="#94a3b8"
                stroke="#334155"
                strokeWidth="2"
              />
              <path
                d="M270 110 L305 120 L305 150"
                fill="#e2e8f0"
                stroke="#334155"
                strokeWidth="2"
              />
              <rect
                x="250"
                y="125"
                width="34"
                height="28"
                rx="4"
                fill="#7dd3fc"
                stroke="#0369a1"
              />
              <circle cx="110" cy="175" r="16" fill="#1e293b" />
              <circle cx="265" cy="175" r="16" fill="#1e293b" />
              <text x="18" y="30" fill="#64748b" fontSize="12">
                Tippen = Schaden setzen
              </text>
            </>
          )}
        </svg>

        {markers
          .filter((marker) => marker.sketch_view === view)
          .map((marker) => (
            <span
              key={marker.id}
              className={cn(
                "absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold text-white shadow",
                marker.is_readonly ? "bg-sky-600" : "bg-rose-600",
              )}
              style={{ left: `${marker.x_pct}%`, top: `${marker.y_pct}%` }}
              title={marker.is_readonly ? "Vorschaden" : `Marker ${marker.marker_no}`}
            >
              {marker.marker_no}
            </span>
          ))}
      </div>
    </div>
  );
}
