export type BookingStep = "suche" | "fahrzeug" | "daten";

const STEPS: Array<{ id: BookingStep; label: string }> = [
  { id: "suche", label: "Suche" },
  { id: "fahrzeug", label: "Fahrzeug" },
  { id: "daten", label: "Ihre Daten" },
];

const ORDER: Record<BookingStep, number> = {
  suche: 0,
  fahrzeug: 1,
  daten: 2,
};

export function BookingStepper({ step }: { step: BookingStep }) {
  const current = ORDER[step];

  return (
    <ol className="flex w-full max-w-md items-center justify-between gap-2">
      {STEPS.map((item, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={item.id} className="flex min-w-0 flex-1 items-center gap-2">
            <div className="flex min-w-0 flex-col items-center gap-1">
              <span
                className={[
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition",
                  active
                    ? "bg-carwo-ink text-carwo-yellow ring-4 ring-carwo-yellow/35"
                    : done
                      ? "bg-carwo-ink text-white"
                      : "bg-slate-200 text-slate-500",
                ].join(" ")}
                aria-current={active ? "step" : undefined}
              >
                {index + 1}
              </span>
              <span
                className={[
                  "truncate text-[11px] font-medium",
                  active || done ? "text-carwo-ink" : "text-slate-400",
                ].join(" ")}
              >
                {item.label}
              </span>
            </div>
            {index < STEPS.length - 1 ? (
              <span
                aria-hidden
                className={[
                  "mb-4 h-0.5 flex-1 rounded-full",
                  index < current ? "bg-carwo-ink" : "bg-slate-200",
                ].join(" ")}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
