export type BookingStep =
  | "kategorie"
  | "zeitraum"
  | "fahrzeug"
  | "extras"
  | "daten";

const STEPS: Array<{ id: BookingStep; label: string }> = [
  { id: "kategorie", label: "Kategorie" },
  { id: "zeitraum", label: "Zeitraum" },
  { id: "fahrzeug", label: "Fahrzeug" },
  { id: "extras", label: "Extras" },
  { id: "daten", label: "Ihre Daten" },
];

const ORDER: Record<BookingStep, number> = {
  kategorie: 0,
  zeitraum: 1,
  fahrzeug: 2,
  extras: 3,
  daten: 4,
};

export function BookingStepper({ step }: { step: BookingStep }) {
  const current = ORDER[step];

  return (
    <ol className="flex w-full max-w-2xl items-center justify-between gap-1 sm:gap-2">
      {STEPS.map((item, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={item.id} className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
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
                  "truncate text-[10px] font-medium sm:text-[11px]",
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
