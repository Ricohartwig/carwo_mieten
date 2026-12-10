import { formatEuroExact } from "@/lib/booking/pricing";

export type PriceSegmentView = {
  label: string;
  nights: number;
  dailyRate: number;
  subtotal: number;
};

type BookingPriceSummaryProps = {
  days: number;
  baseTotal: number | null;
  dailyRate: number | null;
  seasonal: boolean;
  missingSeasonRates?: boolean;
  segments?: PriceSegmentView[];
  extrasTotal?: number;
  handoverFee?: number;
  grandTotal?: number | null;
  depositEur?: string;
  minRentalDays: number;
  bookingLeadDays?: number;
  notes?: string[];
  sticky?: boolean;
};

export function BookingPriceSummary({
  days,
  baseTotal,
  dailyRate,
  seasonal,
  missingSeasonRates = false,
  segments = [],
  extrasTotal = 0,
  handoverFee = 0,
  grandTotal,
  depositEur,
  minRentalDays,
  bookingLeadDays = 0,
  notes = [],
  sticky = true,
}: BookingPriceSummaryProps) {
  const total =
    grandTotal === undefined
      ? baseTotal == null
        ? null
        : Math.round((baseTotal + extrasTotal + handoverFee) * 100) / 100
      : grandTotal;

  return (
    <aside
      className={[
        "carwo-rise-delay border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-300",
        sticky ? "lg:sticky lg:top-6" : "",
      ].join(" ")}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
        Preisrechner
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-white">
        {total == null ? "auf Anfrage" : formatEuroExact(total)}
      </p>
      <p className="mt-1 text-xs text-slate-400">
        {days > 0 ? `${days} Miettage` : "Zeitraum wählen"}
        {seasonal ? " · Saisonpreis" : dailyRate != null ? " · Tagessatz" : ""}
      </p>

      <dl className="mt-4 space-y-2 border-t border-white/10 pt-3">
        {segments.length > 0 ? (
          segments.map((segment) => (
            <div
              key={`${segment.label}-${segment.dailyRate}`}
              className="flex items-start justify-between gap-3"
            >
              <dt className="text-slate-400">
                {segment.nights}× {segment.label}
                <span className="block text-[11px] text-slate-500">
                  {formatEuroExact(segment.dailyRate)} / Nacht
                </span>
              </dt>
              <dd className="tabular-nums text-slate-200">
                {formatEuroExact(segment.subtotal)}
              </dd>
            </div>
          ))
        ) : (
          <div className="flex items-start justify-between gap-3">
            <dt className="text-slate-400">
              Mietpreis
              {dailyRate != null ? (
                <span className="block text-[11px] text-slate-500">
                  ca. {formatEuroExact(dailyRate)} / Tag
                </span>
              ) : null}
            </dt>
            <dd className="tabular-nums text-slate-200">
              {baseTotal == null ? "–" : formatEuroExact(baseTotal)}
            </dd>
          </div>
        )}
        {handoverFee > 0 ? (
          <div className="flex items-start justify-between gap-3">
            <dt className="text-slate-400">
              Übergabepauschale
              <span className="block text-[11px] text-slate-500">
                einmalig je Buchung
              </span>
            </dt>
            <dd className="tabular-nums text-slate-200">
              {formatEuroExact(handoverFee)}
            </dd>
          </div>
        ) : null}
        {extrasTotal > 0 ? (
          <div className="flex items-start justify-between gap-3">
            <dt className="text-slate-400">Extras</dt>
            <dd className="tabular-nums text-slate-200">
              {formatEuroExact(extrasTotal)}
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs leading-relaxed text-slate-400">
        <p>
          Mindestmietdauer:{" "}
          <span className="text-slate-200">{minRentalDays} Tage</span>
          {days > 0 && days < minRentalDays
            ? " – kürzer nur als Anfrage."
            : "."}
        </p>
        {bookingLeadDays > 0 ? (
          <p>Buchungsvorlauf: {bookingLeadDays} Tage.</p>
        ) : null}
        {missingSeasonRates ? (
          <p className="text-amber-200">
            Saisonpreise unvollständig – Anzeige ggf. als Tagessatz.
          </p>
        ) : null}
        {depositEur ? <p>Kaution: {depositEur} €</p> : null}
        {notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
    </aside>
  );
}
