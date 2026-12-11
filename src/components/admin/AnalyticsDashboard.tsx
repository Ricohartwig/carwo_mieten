import type {
  AnalyticsDashboard as AnalyticsData,
  MonthPoint,
  NamedCount,
  VehicleAnalyticsRow,
} from "@/lib/admin/analytics";
import { formatEuro } from "@/lib/utils/format";
import { formatDateDe } from "@/lib/utils/format";

type Props = {
  data: AnalyticsData;
};

export function AnalyticsDashboard({ data }: Props) {
  const vatPct = Math.round(data.vatRate * 100);
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label={`Umsatz netto (−${vatPct}% MwSt.)`}
          value={formatEuro(data.kpis.revenueTotalNet)}
          hint={`Brutto ${formatEuro(data.kpis.revenueTotalGross)}`}
        />
        <Kpi
          label="Miettage gesamt"
          value={String(data.kpis.rentalDaysTotal)}
          hint="Auslastung in Tagen (ohne Storno)"
        />
        <Kpi
          label="Aktive Vermietungen"
          value={String(data.kpis.activeConfirmed)}
        />
        <Kpi
          label="Offene Buchungsanfragen"
          value={String(data.kpis.openBookingInquiries)}
        />
      </div>

      <p className="text-xs text-slate-500">
        Stand {formatDateDe(data.generatedAt)} · letzte {data.months.length}{" "}
        Monate (Europe/Berlin) · Mietpreise in der App sind brutto; Auswertungen
        zeigen Netto (÷ 1,{vatPct}).
      </p>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard
          title="1. Buchungsanfragen / Monat"
          subtitle="Neue Vorgänge mit Status „Anfrage“ (nach Erstellung)."
          series={data.bookingInquiriesByMonth}
        />
        <ChartCard
          title="2. Neue Buchungen / Monat"
          subtitle="Alle Buchungen nach Erstellungsmonat."
          series={data.bookingsCreatedByMonth}
        />
        <ChartCard
          title="3. Abfahrten / Monat"
          subtitle="Starts nicht stornierter Vermietungen."
          series={data.departuresByMonth}
        />
        <ChartCard
          title="4. Conversion Anfrage → bestätigt"
          subtitle="Anteil bestätigter Buchungen an Anfragen+Bestätigt (nach Erstellung), in %."
          series={data.conversionByMonth}
          valueSuffix="%"
        />
        <ChartCard
          title="5. Storno-Quote / Monat"
          subtitle="Stornierte Anteile aller neuen Buchungen, in %."
          series={data.cancelRateByMonth}
          valueSuffix="%"
        />
        <ChartCard
          title="6. Umsatz brutto / Monat"
          subtitle="Summe Mietpreis inkl. MwSt. nach Startmonat (ohne Storno)."
          series={data.revenueByMonth}
          formatValue={(v) => formatEuro(v)}
        />
        <ChartCard
          title="6b. Umsatz netto / Monat"
          subtitle={`Brutto ÷ 1,${vatPct} (MwSt. ${vatPct} % herausgerechnet).`}
          series={data.revenueNetByMonth}
          formatValue={(v) => formatEuro(v)}
        />
        <BreakdownCard
          title="7. Top Mietklassen"
          subtitle="Nicht stornierte Buchungen nach Fahrzeugklasse."
          rows={data.topCategories}
        />
        <BreakdownCard
          title="8. Buchungsquellen"
          subtitle="Admin, Website, Embed."
          rows={data.sources}
        />
        <ChartCard
          title="9. Auslastung Mieten in Tagen / Monat"
          subtitle={`Summe Miettage nach Startmonat. Ø ${data.avgRentalNights ?? "–"} Tage je Buchung · gesamt ${data.kpis.rentalDaysTotal}.`}
          series={data.rentalNightsByMonth}
        />
        <ChartCard
          title="9b. Auslastung % / Monat"
          subtitle={`Miettage ÷ (${data.fleetSize} Fahrzeuge × Monatstage), in %.`}
          series={data.occupancyByMonth}
          valueSuffix="%"
        />
        <VehicleAnalyticsCard rows={data.perVehicle} vatPct={vatPct} />
        <StatPairCard
          title="10. Offene Posten"
          subtitle="Anzahlung, Restzahlung oder Kaution noch offen."
          primary={{ label: "Offen", value: String(data.openPayments.open) }}
          secondary={{
            label: "Davon überfällig",
            value: String(data.openPayments.overdue),
            warn: data.openPayments.overdue > 0,
          }}
        />
        <BreakdownCard
          title="11. Schäden nach Status"
          subtitle="Verteilung aller Schadensmeldungen."
          rows={data.damagesByStatus}
        />
        <BreakdownCard
          title="11b. Schäden nach Art"
          subtitle="Vorschaden, unterwegs, Rücknahme."
          rows={data.damagesByKind}
        />
        <ChartCard
          title="12. Bewertungen / Monat"
          subtitle={`Ø ${data.reviews.average ?? "–"} ★ · ${data.reviews.count} gesamt · ${data.reviews.googleRedirects} Google-Weiterleitungen.`}
          series={data.reviews.byMonth}
        />
        <ChartCard
          title="13. Mieter-Anfragen / Monat"
          subtitle="Verlängerung & Kaufinteresse aus dem Mieter-Portal."
          series={data.renterInquiriesByMonth}
        />
        <BreakdownCard
          title="13b. Mieter-Anfragen nach Typ"
          subtitle="Verteilung Extension / Purchase."
          rows={data.renterInquiriesByType}
        />
        <StatPairCard
          title="14. Empfehlungen"
          subtitle="Codes und eingelöste Empfehlungen."
          primary={{ label: "Codes", value: String(data.referrals.codes) }}
          secondary={{
            label: "Einlösungen",
            value: String(data.referrals.redemptions),
          }}
        />
        <StatPairCard
          title="15. Stammkunden"
          subtitle="Ab 2 bestätigten Buchungen."
          primary={{
            label: "Stammkunden",
            value: String(data.customers.stammkunden),
          }}
          secondary={{
            label: "Anteil",
            value:
              data.customers.stammkundenShare == null
                ? "–"
                : `${data.customers.stammkundenShare} %`,
          }}
        />
        <StatPairCard
          title="16. Vorlaufzeit"
          subtitle="Tage von Buchungsanlage bis Abfahrt (ohne Storno)."
          primary={{
            label: "Ø Vorlauf",
            value:
              data.avgLeadDays == null ? "–" : `${data.avgLeadDays} Tage`,
          }}
          secondary={{
            label: "Mieter gesamt",
            value: String(data.customers.total),
          }}
        />
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </p>
      <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-semibold tabular-nums text-slate-900">
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

function VehicleAnalyticsCard({
  rows,
  vatPct,
}: {
  rows: VehicleAnalyticsRow[];
  vatPct: number;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 xl:col-span-2">
      <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-slate-900">
        17–19. Pro Fahrzeug
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Auslastung in Miettagen, Anzahl Mieterträge und Umsatz netto (−{vatPct}%
        MwSt.). Ohne Stornos.
      </p>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Noch keine Daten.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wide text-slate-400">
                <th className="py-2 pr-3 font-semibold">Fahrzeug</th>
                <th className="py-2 pr-3 text-right font-semibold">
                  Mieterträge
                </th>
                <th className="py-2 pr-3 text-right font-semibold">
                  Auslastung (Tage)
                </th>
                <th className="py-2 pr-3 text-right font-semibold">
                  Umsatz netto
                </th>
                <th className="py-2 text-right font-semibold">Brutto</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.key}
                  className="border-b border-slate-50 text-slate-700"
                >
                  <td className="py-2 pr-3 font-medium text-slate-900">
                    {row.label}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {row.rentalCount}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {row.rentalDays}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums font-semibold text-slate-900">
                    {formatEuro(row.revenueNet)}
                  </td>
                  <td className="py-2 text-right tabular-nums text-slate-500">
                    {formatEuro(row.revenueGross)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ChartCard({
  title,
  subtitle,
  series,
  valueSuffix = "",
  formatValue,
}: {
  title: string;
  subtitle: string;
  series: MonthPoint[];
  valueSuffix?: string;
  formatValue?: (value: number) => string;
}) {
  const max = Math.max(1, ...series.map((item) => item.value));
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-slate-900">
        {title}
      </h2>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      <div className="mt-4 flex h-36 items-end gap-1.5">
        {series.map((item) => {
          const height = Math.max(4, Math.round((item.value / max) * 100));
          const display = formatValue
            ? formatValue(item.value)
            : `${item.value}${valueSuffix}`;
          return (
            <div
              key={item.month}
              className="group relative flex min-w-0 flex-1 flex-col items-center justify-end"
              title={`${item.label}: ${display}`}
            >
              <span className="pointer-events-none absolute -top-6 hidden rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white group-hover:block">
                {display}
              </span>
              <div
                className="w-full rounded-t-md bg-amber-400/90 transition group-hover:bg-amber-500"
                style={{ height: `${height}%` }}
              />
              <span className="mt-1 truncate text-[10px] text-slate-500">
                {item.label.replace(/(\d{4})/, "").trim() || item.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-xs text-slate-600">
          <thead>
            <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wide text-slate-400">
              <th className="py-1 pr-2 font-semibold">Monat</th>
              <th className="py-1 text-right font-semibold">Wert</th>
            </tr>
          </thead>
          <tbody>
            {[...series].reverse().map((item) => (
              <tr key={`row-${item.month}`} className="border-b border-slate-50">
                <td className="py-1 pr-2">{item.label}</td>
                <td className="py-1 text-right tabular-nums text-slate-800">
                  {formatValue
                    ? formatValue(item.value)
                    : `${item.value}${valueSuffix}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function BreakdownCard({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: NamedCount[];
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-slate-900">
        {title}
      </h2>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Noch keine Daten.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {rows.map((row) => (
            <li key={row.key}>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate font-medium text-slate-800">
                  {row.label}
                </span>
                <span className="tabular-nums text-slate-700">{row.value}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-slate-900"
                  style={{ width: `${Math.round((row.value / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StatPairCard({
  title,
  subtitle,
  primary,
  secondary,
}: {
  title: string;
  subtitle: string;
  primary: { label: string; value: string };
  secondary: { label: string; value: string; warn?: boolean };
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold text-slate-900">
        {title}
      </h2>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-50 px-3 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {primary.label}
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
            {primary.value}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 px-3 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {secondary.label}
          </p>
          <p
            className={[
              "mt-1 text-xl font-semibold tabular-nums",
              secondary.warn ? "text-orange-700" : "text-slate-900",
            ].join(" ")}
          >
            {secondary.value}
          </p>
        </div>
      </div>
    </section>
  );
}
