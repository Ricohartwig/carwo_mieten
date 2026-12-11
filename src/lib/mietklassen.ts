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

/** Repräsentatives Modell je Mietklasse (Heldenbild / Anzeige). */
export const MIETKLASSE_MODEL_LABELS: Record<MietklasseCode, string> = {
  V1: "Challenger V217",
  A1: "Challenger C194",
  A2: "Challenger C387",
  T1: "Challenger S194",
  T2: "Challenger 260",
  T3: "Challenger 317",
  I1: "Challenger Vollintegriert",
  C1: "Caravelair Alba 400",
  C2: "Caravelair Alba 486",
  C3: "Caravelair Alba 496",
};

/**
 * Freigestellte Kategorie-Heldenbilder (PNG, transparent/schwarz)
 * unter public/categories/.
 */
export const MIETKLASSE_HERO_IMAGE: Record<MietklasseCode, string> = {
  V1: "/categories/V1.png",
  A1: "/categories/A1.png",
  A2: "/categories/A2.png",
  T1: "/categories/T1.png",
  T2: "/categories/T2.png",
  T3: "/categories/T3.png",
  I1: "/categories/I1.png",
  C1: "/categories/C1.png",
  C2: "/categories/C2.png",
  C3: "/categories/C3.png",
};

/** Kategorie-Heldenbilder: freigestellt → object-contain auf dunklem Grund. */
export function isCategoryHeroImageUrl(
  url: string | null | undefined,
): boolean {
  return Boolean(url && url.startsWith("/categories/"));
}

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
