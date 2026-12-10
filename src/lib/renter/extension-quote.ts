/** Hilfen für „Länger bleiben“-Sofortpreis (Anfrage, keine Auto-Buchung). */

export type ExtensionQuoteResult = {
  desiredEndDate: string;
  nights: number;
  available: boolean;
  /** Saison- oder Flat-Preis für die Verlängerungsnächte; null = nicht berechenbar. */
  priceTotal: number | null;
  dailyAverage: number | null;
  seasonal: boolean;
};

export function formatExtensionQuoteMeta(quote: ExtensionQuoteResult): string {
  const nightsLabel =
    quote.nights === 1 ? "1 Nacht" : `${quote.nights} Nächte`;
  if (quote.available && quote.priceTotal != null) {
    const price = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(quote.priceTotal);
    return `Sofortpreis ${price} · ${nightsLabel} · Zeitraum frei (Bestätigung durch CarWo)`;
  }
  if (quote.available) {
    return `Zeitraum frei · ${nightsLabel} · Preis auf Anfrage (Bestätigung durch CarWo)`;
  }
  return `Zeitraum aktuell belegt · ${nightsLabel} · CarWo prüft Alternativen`;
}

export function mergeExtensionMessage(
  userMessage: string | null,
  quote: ExtensionQuoteResult,
): string {
  const meta = `[${formatExtensionQuoteMeta(quote)}]`;
  const body = userMessage?.trim() || "";
  return body ? `${meta}\n${body}` : meta;
}
