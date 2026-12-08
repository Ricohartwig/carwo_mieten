/** Europäische Länder inkl. EWR und typischer Reiseziele mit zentraler Notrufnummer. */

export type EuropeEmergencyCountry = {
  /** ISO 3166-1 alpha-2 */
  code: string;
  name: string;
  /** Zentrale Notrufnummer bei akuter Lebensgefahr */
  emergencyNumber: string;
};

export const DEFAULT_EUROPE_COUNTRY_CODE = "DE";

export const EUROPE_EMERGENCY_STORAGE_KEY = "carwo.europe-emergency-country";

/**
 * Primäre zentrale Notrufnummer je Land.
 * In den meisten EU/EWR-Ländern gilt 112; abweichende klassische Nummern
 * (z. B. UK 999) sind hinterlegt. Schweiz: 112 als zentrale Notfallnummer.
 */
export const EUROPE_EMERGENCY_COUNTRIES: EuropeEmergencyCountry[] = [
  { code: "AL", name: "Albanien", emergencyNumber: "112" },
  { code: "AD", name: "Andorra", emergencyNumber: "112" },
  { code: "BE", name: "Belgien", emergencyNumber: "112" },
  { code: "BA", name: "Bosnien und Herzegowina", emergencyNumber: "112" },
  { code: "BG", name: "Bulgarien", emergencyNumber: "112" },
  { code: "DK", name: "Dänemark", emergencyNumber: "112" },
  { code: "DE", name: "Deutschland", emergencyNumber: "112" },
  { code: "EE", name: "Estland", emergencyNumber: "112" },
  { code: "FI", name: "Finnland", emergencyNumber: "112" },
  { code: "FR", name: "Frankreich", emergencyNumber: "112" },
  { code: "GR", name: "Griechenland", emergencyNumber: "112" },
  { code: "IE", name: "Irland", emergencyNumber: "112" },
  { code: "IS", name: "Island", emergencyNumber: "112" },
  { code: "IT", name: "Italien", emergencyNumber: "112" },
  { code: "XK", name: "Kosovo", emergencyNumber: "112" },
  { code: "HR", name: "Kroatien", emergencyNumber: "112" },
  { code: "LV", name: "Lettland", emergencyNumber: "112" },
  { code: "LI", name: "Liechtenstein", emergencyNumber: "112" },
  { code: "LT", name: "Litauen", emergencyNumber: "112" },
  { code: "LU", name: "Luxemburg", emergencyNumber: "112" },
  { code: "MT", name: "Malta", emergencyNumber: "112" },
  { code: "MD", name: "Moldau", emergencyNumber: "112" },
  { code: "MC", name: "Monaco", emergencyNumber: "112" },
  { code: "ME", name: "Montenegro", emergencyNumber: "112" },
  { code: "NL", name: "Niederlande", emergencyNumber: "112" },
  { code: "MK", name: "Nordmazedonien", emergencyNumber: "112" },
  { code: "NO", name: "Norwegen", emergencyNumber: "112" },
  { code: "AT", name: "Österreich", emergencyNumber: "112" },
  { code: "PL", name: "Polen", emergencyNumber: "112" },
  { code: "PT", name: "Portugal", emergencyNumber: "112" },
  { code: "RO", name: "Rumänien", emergencyNumber: "112" },
  { code: "SM", name: "San Marino", emergencyNumber: "112" },
  { code: "SE", name: "Schweden", emergencyNumber: "112" },
  { code: "CH", name: "Schweiz", emergencyNumber: "112" },
  { code: "RS", name: "Serbien", emergencyNumber: "112" },
  { code: "SK", name: "Slowakei", emergencyNumber: "112" },
  { code: "SI", name: "Slowenien", emergencyNumber: "112" },
  { code: "ES", name: "Spanien", emergencyNumber: "112" },
  { code: "CZ", name: "Tschechien", emergencyNumber: "112" },
  { code: "TR", name: "Türkei", emergencyNumber: "112" },
  { code: "UA", name: "Ukraine", emergencyNumber: "112" },
  { code: "HU", name: "Ungarn", emergencyNumber: "112" },
  { code: "VA", name: "Vatikanstadt", emergencyNumber: "112" },
  { code: "GB", name: "Vereinigtes Königreich", emergencyNumber: "999" },
  { code: "CY", name: "Zypern", emergencyNumber: "112" },
];

const byCode = new Map(
  EUROPE_EMERGENCY_COUNTRIES.map((country) => [country.code, country]),
);

export function getEuropeEmergencyCountry(
  code: string | null | undefined,
): EuropeEmergencyCountry {
  if (code && byCode.has(code)) {
    return byCode.get(code)!;
  }
  return byCode.get(DEFAULT_EUROPE_COUNTRY_CODE)!;
}

export function parseStoredEuropeCountryCode(
  raw: string | null | undefined,
): string {
  const code = raw?.trim().toUpperCase() ?? "";
  return byCode.has(code) ? code : DEFAULT_EUROPE_COUNTRY_CODE;
}

export function emergencyCallLabel(emergencyNumber: string): string {
  return `Notruf ${emergencyNumber}`;
}

export function emergencyTelHref(emergencyNumber: string): string {
  return `tel:${emergencyNumber.replace(/\D/g, "")}`;
}
