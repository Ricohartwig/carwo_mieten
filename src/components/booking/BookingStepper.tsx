export type BookingStep =
  | "kategorie"
  | "zeitraum"
  | "fahrzeug"
  | "extras"
  | "daten";

const STEPS: Array<{ id: BookingStep; label: string }> = [
  { id: "kategorie", label: "Klasse" },
  { id: "zeitraum", label: "Reise" },
  { id: "fahrzeug", label: "Camper" },
  { id: "extras", label: "Extras" },
  { id: "daten", label: "Anfrage" },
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
    <nav aria-label="Buchungsschritte" className="w-full max-w-xl">
      <ol className="flex items-center justify-center gap-1 sm:gap-2">
        {STEPS.map((item, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <li key={item.id} className="flex items-center gap-1 sm:gap-2">
              <span
                className={[
                  "text-[11px] font-semibold tracking-wide transition sm:text-xs",
                  active
                    ? "text-carwo-yellow"
                    : done
                      ? "text-white"
                      : "text-slate-500",
                ].join(" ")}
                aria-current={active ? "step" : undefined}
              >
                {item.label}
              </span>
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden
                  className={[
                    "h-px w-3 sm:w-5",
                    index < current ? "bg-carwo-yellow/70" : "bg-white/15",
                  ].join(" ")}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
