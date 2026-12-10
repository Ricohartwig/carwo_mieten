/** Saisonpreise: Fenster pro Jahr, Tagessätze pro Mietklasse × Saison × Jahr. */

export const RENTAL_SEASON_KEYS = [
  "sparsaison_1",
  "vorsaison",
  "hauptsaison",
  "nachsaison",
  "sparsaison_2",
] as const;

export type RentalSeasonKey = (typeof RENTAL_SEASON_KEYS)[number];

export const RENTAL_SEASON_LABELS: Record<RentalSeasonKey, string> = {
  sparsaison_1: "Sparsaison",
  vorsaison: "Vorsaison",
  hauptsaison: "Hauptsaison",
  nachsaison: "Nachsaison",
  sparsaison_2: "Sparsaison",
};

/** Kurzlabel für Tabellenköpfe (zwei Sparsaisons unterscheidbar). */
export const RENTAL_SEASON_SHORT_LABELS: Record<RentalSeasonKey, string> = {
  sparsaison_1: "Spar (1)",
  vorsaison: "Vor",
  hauptsaison: "Haupt",
  nachsaison: "Nach",
  sparsaison_2: "Spar (2)",
};

export function isRentalSeasonKey(value: string): value is RentalSeasonKey {
  return (RENTAL_SEASON_KEYS as readonly string[]).includes(value);
}

/** Standardfenster für ein Kalenderjahr (editierbar im Admin). */
export function defaultSeasonWindowsForYear(
  year: number,
): Array<{
  season_key: RentalSeasonKey;
  start_date: string;
  end_date: string;
  sort_order: number;
}> {
  return [
    {
      season_key: "sparsaison_1",
      start_date: `${year}-01-01`,
      end_date: `${year}-03-31`,
      sort_order: 1,
    },
    {
      season_key: "vorsaison",
      start_date: `${year}-04-01`,
      end_date: `${year}-06-14`,
      sort_order: 2,
    },
    {
      season_key: "hauptsaison",
      start_date: `${year}-06-15`,
      end_date: `${year}-08-31`,
      sort_order: 3,
    },
    {
      season_key: "nachsaison",
      start_date: `${year}-09-01`,
      end_date: `${year}-10-31`,
      sort_order: 4,
    },
    {
      season_key: "sparsaison_2",
      start_date: `${year}-11-01`,
      end_date: `${year}-12-31`,
      sort_order: 5,
    },
  ];
}

export type SeasonWindowLike = {
  season_key: RentalSeasonKey | string;
  start_date: string;
  end_date: string;
};

/** Findet die Saison für ein ISO-Datum (YYYY-MM-DD). */
export function seasonKeyForDate(
  isoDate: string,
  windows: SeasonWindowLike[],
): RentalSeasonKey | null {
  for (const window of windows) {
    if (isoDate >= window.start_date && isoDate <= window.end_date) {
      return isRentalSeasonKey(window.season_key) ? window.season_key : null;
    }
  }
  return null;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d!));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export type SeasonRateLike = {
  category: string;
  season_key: string;
  daily_rate: number | null;
};

export type SeasonalPriceSegment = {
  seasonKey: RentalSeasonKey;
  label: string;
  nights: number;
  dailyRate: number;
  subtotal: number;
};

/**
 * Summiert Tagessätze über Mietnächte (end exclusive).
 * Fehlende Saison oder fehlender Preis → null (kein vollständiger Vorschlag).
 */
export function computeSeasonalRentalPrice(params: {
  category: string;
  startDate: string;
  endDate: string;
  windows: SeasonWindowLike[];
  rates: SeasonRateLike[];
}): {
  total: number;
  nights: number;
  missing: boolean;
  segments: SeasonalPriceSegment[];
} | null {
  const { category, startDate, endDate, windows, rates } = params;
  if (!startDate || !endDate || endDate <= startDate) return null;

  const rateMap = new Map<string, number | null>();
  for (const row of rates) {
    if (row.category !== category) continue;
    rateMap.set(row.season_key, row.daily_rate);
  }

  let total = 0;
  let nights = 0;
  let missing = false;
  const segmentMap = new Map<RentalSeasonKey, SeasonalPriceSegment>();
  let cursor = startDate;
  while (cursor < endDate) {
    nights += 1;
    const season = seasonKeyForDate(cursor, windows);
    if (!season) {
      missing = true;
      cursor = addDaysIso(cursor, 1);
      continue;
    }
    const rate = rateMap.get(season);
    if (rate == null || !Number.isFinite(rate)) {
      missing = true;
    } else {
      total += rate;
      const existing = segmentMap.get(season);
      if (existing) {
        existing.nights += 1;
        existing.subtotal = Math.round((existing.subtotal + rate) * 100) / 100;
      } else {
        segmentMap.set(season, {
          seasonKey: season,
          label: RENTAL_SEASON_LABELS[season],
          nights: 1,
          dailyRate: rate,
          subtotal: rate,
        });
      }
    }
    cursor = addDaysIso(cursor, 1);
  }

  if (nights === 0) return null;
  return {
    total: Math.round(total * 100) / 100,
    nights,
    missing,
    segments: [...segmentMap.values()],
  };
}

export function parseYearParam(
  raw: string | null | undefined,
  fallback: number,
): number {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isFinite(n) || n < 2000 || n > 2100) return fallback;
  return n;
}
