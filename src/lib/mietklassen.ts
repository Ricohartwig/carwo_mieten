/**
 * Offizielle CarWo-Mietklassen (Codes exakt).
 * Buchstabe = Bauform, Ziffer = Variante innerhalb der Bauform.
 */
export const MIETKLASSE_CODES = [
  "V1",
  "A1",
  "A2",
  "T1",
  "T2",
  "T3",
  "I1",
  "C1",
  "C2",
  "C3",
] as const;

export type MietklasseCode = (typeof MIETKLASSE_CODES)[number];

/** Alias für bestehende Vehicle-Typen / Formulare */
export type VehicleCategory = MietklasseCode;

export const MIETKLASSE_FAMILY_LABELS = {
  V: "Kastenwagen / Camper Van",
  A: "Alkoven",
  T: "Teilintegriert",
  I: "Vollintegriert",
  C: "Wohnwagen",
} as const;

export type MietklasseFamily = keyof typeof MIETKLASSE_FAMILY_LABELS;

/** Reihenfolge für Selects / Filter (wie offizielle Liste) */
export const VEHICLE_CATEGORIES: VehicleCategory[] = [...MIETKLASSE_CODES];

export function isMietklasseCode(value: string): value is MietklasseCode {
  return (MIETKLASSE_CODES as readonly string[]).includes(value);
}

export function mietklasseFamily(
  code: string,
): MietklasseFamily | null {
  const letter = code.trim().charAt(0).toUpperCase();
  if (letter in MIETKLASSE_FAMILY_LABELS) {
    return letter as MietklasseFamily;
  }
  return null;
}

export function mietklasseFamilyLabel(code: string): string {
  const family = mietklasseFamily(code);
  return family ? MIETKLASSE_FAMILY_LABELS[family] : code;
}

/** Anzeige z. B. „T1 — Teilintegriert“ */
export function mietklasseLabel(code: string): string {
  if (!code) return "";
  const familyLabel = mietklasseFamilyLabel(code);
  if (familyLabel === code) return code;
  return `${code} — ${familyLabel}`;
}

export function isWohnwagenMietklasse(code: string): boolean {
  return mietklasseFamily(code) === "C";
}

export const MIETKLASSE_OPTIONS = MIETKLASSE_CODES.map((code) => ({
  value: code,
  label: mietklasseLabel(code),
}));
