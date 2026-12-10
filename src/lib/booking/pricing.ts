import type { RentalExtra, RentalExtraPricingType } from "@/types/database";

const euroExact = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Anzeige mit Cent, z. B. „EUR 39,00“. */
export function formatEuroExact(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "Preis auf Anfrage";
  return euroExact.format(value);
}

/** Abrechenbare Tage: Kalendertage zwischen Start und Ende (11.–15. = 4). */
export function rentalDayCount(startDate: string, endDate: string): number {
  const start = parseIsoDateUtc(startDate);
  const end = parseIsoDateUtc(endDate);
  if (!start || !end || end < start) return 0;
  const ms = end.getTime() - start.getTime();
  return Math.round(ms / 86_400_000);
}

export function parseIsoDateUtc(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!));
}

export function addDaysIso(iso: string, days: number): string {
  const date = parseIsoDateUtc(iso);
  if (!date) return iso;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function extraLineTotal(
  extra: Pick<RentalExtra, "price" | "pricing_type">,
  days: number,
  quantity = 1,
): number {
  const unit = Number(extra.price) || 0;
  const qty = Math.max(1, quantity);
  switch (extra.pricing_type as RentalExtraPricingType) {
    case "per_day":
      return unit * Math.max(days, 1) * qty;
    case "once":
    case "per_booking":
    default:
      return unit * qty;
  }
}

export function pricingTypeLabel(type: RentalExtraPricingType): string {
  switch (type) {
    case "per_day":
      return "pro Tag";
    case "per_booking":
      return "pro Buchung";
    case "once":
    default:
      return "einmalig";
  }
}

export type PriceBreakdown = {
  days: number;
  dailyRate: number | null;
  baseTotal: number | null;
  extrasTotal: number;
  /** Fixe Übergabepauschale pro Buchung (EUR). */
  handoverFee: number;
  grandTotal: number | null;
  extraLines: Array<{
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
};

/** Betrag aus rental_settings (z. B. „160“ / „160,00“). */
export function parseEuroSetting(value: string | null | undefined): number {
  if (value == null) return 0;
  const normalized = String(value).trim().replace(/\s/g, "").replace(",", ".");
  if (!normalized) return 0;
  const amount = Number.parseFloat(normalized);
  return Number.isFinite(amount) && amount >= 0 ? amount : 0;
}

export function computeBookingPrice(params: {
  startDate: string;
  endDate: string;
  dailyRate: number | null;
  /** Wenn gesetzt, ersetzt flat dailyRate × Tage (Saisonpreis). */
  baseTotalOverride?: number | null;
  /** Fixe Übergabepauschale (Standard 160). */
  handoverFeeEur?: number | null;
  extras: Array<Pick<RentalExtra, "id" | "name" | "price" | "pricing_type">>;
  selectedExtraIds: string[];
}): PriceBreakdown {
  const days = rentalDayCount(params.startDate, params.endDate);
  const dailyRate =
    params.dailyRate == null || Number.isNaN(Number(params.dailyRate))
      ? null
      : Number(params.dailyRate);
  const flatBase =
    dailyRate == null || days <= 0 ? null : dailyRate * days;
  const baseTotal =
    params.baseTotalOverride === undefined
      ? flatBase
      : params.baseTotalOverride;

  const handoverFee = Math.max(0, Number(params.handoverFeeEur) || 0);

  const selected = new Set(params.selectedExtraIds);
  const extraLines = params.extras
    .filter((extra) => selected.has(extra.id))
    .map((extra) => {
      const unitPrice = Number(extra.price) || 0;
      const lineTotal = extraLineTotal(extra, days, 1);
      return {
        id: extra.id,
        name: extra.name,
        quantity: 1,
        unitPrice,
        lineTotal,
      };
    });

  const extrasTotal = extraLines.reduce((sum, line) => sum + line.lineTotal, 0);
  const grandTotal =
    baseTotal == null
      ? null
      : Math.round((baseTotal + extrasTotal + handoverFee) * 100) / 100;

  return {
    days,
    dailyRate,
    baseTotal,
    extrasTotal,
    handoverFee,
    grandTotal,
    extraLines,
  };
}
