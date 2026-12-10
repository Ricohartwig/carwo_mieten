import {
  buildBookingStatusTimeline,
  type BookingTimelineInput,
  type BookingTimelineStep,
} from "@/lib/booking/status-timeline";
import { cn } from "@/lib/utils/cn";
import { Check } from "lucide-react";

type Props = {
  input: BookingTimelineInput;
  /** admin = dichtere Liste; renter = Start-Home */
  variant?: "renter" | "admin";
  className?: string;
};

export function BookingStatusTimeline({
  input,
  variant = "renter",
  className,
}: Props) {
  const { steps, cancelled, currentId } = buildBookingStatusTimeline(input);
  const currentLabel = steps.find((step) => step.id === currentId)?.label;

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border",
        variant === "admin"
          ? "border-slate-200 bg-white shadow-sm"
          : "border-carwo-border bg-white",
        className,
      )}
    >
      <div
        className={cn(
          "border-b px-4 py-3",
          variant === "admin" ? "border-slate-100" : "border-carwo-border/80",
        )}
      >
        <h2
          className={cn(
            "text-sm font-semibold uppercase tracking-[0.14em]",
            variant === "admin" ? "text-slate-500" : "text-slate-500",
          )}
        >
          Status
        </h2>
        <p className="mt-1 text-sm text-slate-700">
          {cancelled
            ? "Buchung storniert"
            : currentLabel
              ? `Aktuell: ${currentLabel}`
              : "Reise abgeschlossen"}
        </p>
      </div>

      <ol className="space-y-0 px-4 py-3">
        {steps.map((step, index) => (
          <TimelineRow
            key={step.id}
            step={step}
            isLast={index === steps.length - 1}
            muted={cancelled && step.state !== "done"}
          />
        ))}
      </ol>
    </section>
  );
}

function TimelineRow({
  step,
  isLast,
  muted,
}: {
  step: BookingTimelineStep;
  isLast: boolean;
  muted?: boolean;
}) {
  const done = step.state === "done";
  const current = step.state === "current";

  return (
    <li className="flex gap-3">
      <div className="flex w-6 flex-col items-center">
        <span
          className={cn(
            "inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold",
            done && "border-emerald-600 bg-emerald-600 text-white",
            current &&
              "border-carwo-yellow bg-carwo-yellow text-carwo-ink ring-2 ring-carwo-yellow/30",
            !done &&
              !current &&
              "border-slate-200 bg-white text-slate-400",
            muted && !done && "opacity-50",
          )}
        >
          {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
          {current ? "•" : null}
        </span>
        {!isLast ? (
          <span
            className={cn(
              "mt-1 w-px flex-1 min-h-4",
              done ? "bg-emerald-300" : "bg-slate-200",
            )}
          />
        ) : null}
      </div>
      <div className={cn("pb-4", isLast && "pb-1", muted && !done && "opacity-60")}>
        <p
          className={cn(
            "text-sm font-semibold",
            current ? "text-carwo-ink" : "text-slate-800",
          )}
        >
          {step.label}
        </p>
        {step.detail ? (
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            {step.detail}
          </p>
        ) : null}
      </div>
    </li>
  );
}
