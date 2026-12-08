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

/** Neutraler Platzhalter bis manuelle Zuordnung (Import / noch offen) */
export const MIETKLASSE_UNASSIGNED = "offen" as const;

/** Alias für bestehende Vehicle-Typen / Formulare */
export type VehicleCategory = MietklasseCode | typeof MIETKLASSE_UNASSIGNED;

export const MIETKLASSE_FAMILY_LABELS = {
  V: "Kastenwagen / Camper Van",
  A: "Alkoven",
  T: "Teilintegriert",
  I: "Vollintegriert",
  C: "Wohnwagen",
} as const;

export type MietklasseFamily = keyof typeof MIETKLASSE_FAMILY_LABELS;

/** Reihenfolge für Selects / Filter (offen zuerst, dann offizielle Codes) */
export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  MIETKLASSE_UNASSIGNED,
  ...MIETKLASSE_CODES,
];

export function isMietklasseCode(value: string): value is MietklasseCode {
  return (MIETKLASSE_CODES as readonly string[]).includes(value);
}

export function isVehicleCategory(value: string): value is VehicleCategory {
  return value === MIETKLASSE_UNASSIGNED || isMietklasseCode(value);
}

export function mietklasseFamily(
  code: string,
): MietklasseFamily | null {
  if (code === MIETKLASSE_UNASSIGNED) return null;
  const letter = code.trim().charAt(0).toUpperCase();
  if (letter in MIETKLASSE_FAMILY_LABELS) {
    return letter as MietklasseFamily;
  }
  return null;
}

export function mietklasseFamilyLabel(code: string): string {
  if (code === MIETKLASSE_UNASSIGNED) return "Noch nicht zugeordnet";
  const family = mietklasseFamily(code);
  return family ? MIETKLASSE_FAMILY_LABELS[family] : code;
}

/** Anzeige z. B. „T1 — Teilintegriert“ */
export function mietklasseLabel(code: string): string {
  if (!code) return "";
  if (code === MIETKLASSE_UNASSIGNED) return "offen — noch nicht zugeordnet";
  const familyLabel = mietklasseFamilyLabel(code);
  if (familyLabel === code) return code;
  return `${code} — ${familyLabel}`;
}

export function isWohnwagenMietklasse(code: string): boolean {
  return mietklasseFamily(code) === "C";
}

export const MIETKLASSE_OPTIONS = VEHICLE_CATEGORIES.map((code) => ({
  value: code,
  label: mietklasseLabel(code),
}));
