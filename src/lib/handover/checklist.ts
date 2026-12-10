export type CheckValue = "ok" | "def" | null;

export type ChecklistPhase = "handover" | "return";

export type ChecklistItemDef = {
  key: string;
  label: string;
  hint?: string;
  /** Zusätzliches Zahlenfeld parallel zu OK/def. */
  qtyKey?: string;
};

export type ChecklistSectionDef = {
  id: string;
  title: string;
  hint?: string;
  items: ChecklistItemDef[];
};

export const HANDOVER_CHECKLIST_SECTIONS: ChecklistSectionDef[] = [
  {
    id: "exterior",
    title: "Zustand der Fahrzeug-Außenflächen",
    hint: "Bei Schäden bitte unter Vorschäden / offene Schäden als Text eintragen.",
    items: [
      { key: "exterior.front", label: "Front" },
      { key: "exterior.left", label: "Seitenwand links" },
      { key: "exterior.roof", label: "Dach" },
      { key: "exterior.rear", label: "Heck" },
      { key: "exterior.right", label: "Seitenwand rechts" },
      {
        key: "exterior.locks",
        label:
          "Uneingeschränkte Funktionalität aller Riegel, Verschlüsse, Schlösser, Serviceklappen",
      },
      {
        key: "exterior.tanks",
        label: "WC-Tank und Wassertank leer und sauber",
      },
    ],
  },
  {
    id: "functions",
    title: "Funktion erklärt",
    items: [
      {
        key: "functions.panel",
        label: "Schalt- und Steuertafel (Hauptschalter ein)",
      },
      {
        key: "functions.heating",
        label: "Heizung und Boiler einschalten und auf Funktion prüfen",
      },
      {
        key: "functions.kitchen",
        label:
          "Küche (Kühlschrank Gas / 230 V / 12 V, Kocher, Backofen, Spüle)",
      },
      { key: "functions.bath", label: "Bad (WC, Dusche, Waschbecken)" },
      {
        key: "functions.water",
        label: "Wasserentnahmestellen und Abläufe ohne Mangel",
      },
    ],
  },
  {
    id: "surfaces",
    title: "Fenster, Klappen, Oberflächen u. Beleuchtung",
    hint:
      "Dichtungen, Scharniere, Verschlüsse, Rollos, Lichtschalter auf Funktion & Sauberkeit geprüft.",
    items: [
      { key: "surfaces.cab", label: "im Fahrerhaus" },
      { key: "surfaces.living", label: "im Sitzbereich" },
      { key: "surfaces.kitchen", label: "im Küchenbereich" },
      { key: "surfaces.sleep", label: "im Schlafbereich" },
      { key: "surfaces.bath", label: "im Badbereich" },
    ],
  },
  {
    id: "docs",
    title: "Unterlagen & Zubehör",
    items: [
      {
        key: "docs.papers",
        label:
          "Zulassung (KFZ-Schein), intern. grüne Versicherungskarte, Schadensanzeige",
      },
      {
        key: "docs.gas_manual",
        label: "11kg Gasflasche, Betriebsanleitung (Basis, Aufbau)",
      },
    ],
  },
  {
    id: "extras",
    title: "Sonderzubehör",
    items: [
      { key: "extras.awning", label: "Markise mit Kurbel" },
      {
        key: "extras.bike",
        label: "Fahrradträger mit Schienen und Haltern",
        qtyKey: "bike_rails",
      },
      {
        key: "extras.table",
        label: "Tisch und Stühle",
        qtyKey: "chairs",
      },
    ],
  },
  {
    id: "boxes",
    title: "Miet-Box & Küchen-Box",
    items: [
      {
        key: "boxes.rental",
        label:
          "Miet-Box: WC-Zusatz, Auffahrkeile, Wasserschlauch, CEE-230V Stromkabel, Warnweste u. -dreieck",
      },
      {
        key: "boxes.kitchen",
        label:
          "Küchen-Box: 4x Becher, 4x Teller, 4x Tassen, Töpfe, Pfannen, Besteck",
      },
    ],
  },
];

export type ChecklistState = Record<
  string,
  { handover: CheckValue; return: CheckValue }
>;

export function emptyChecklistState(): ChecklistState {
  const state: ChecklistState = {};
  for (const section of HANDOVER_CHECKLIST_SECTIONS) {
    for (const item of section.items) {
      state[item.key] = { handover: null, return: null };
    }
  }
  return state;
}

export function mergeChecklist(
  raw: unknown,
): ChecklistState {
  const base = emptyChecklistState();
  if (!raw || typeof raw !== "object") return base;
  const source = raw as Record<string, { handover?: CheckValue; return?: CheckValue }>;
  for (const key of Object.keys(base)) {
    const row = source[key];
    if (!row) continue;
    base[key] = {
      handover: row.handover === "ok" || row.handover === "def" ? row.handover : null,
      return: row.return === "ok" || row.return === "def" ? row.return : null,
    };
  }
  return base;
}

export function sectionProgress(
  section: ChecklistSectionDef,
  checklist: ChecklistState,
  phase: ChecklistPhase,
): { done: number; total: number } {
  const total = section.items.length;
  let done = 0;
  for (const item of section.items) {
    if (checklist[item.key]?.[phase]) done += 1;
  }
  return { done, total };
}

export const FUEL_PRESETS = [
  "Reserve",
  "10%",
  "20%",
  "80%",
  "90%",
  "voll",
] as const;

/** Gleiche Stufen wie Dieselfüllmenge (AdBlue / Blue). */
export const BLUE_PRESETS = FUEL_PRESETS;

export const RETURN_ISSUE_TYPES = [
  { value: "beschaedigung", label: "Beschädigung" },
  { value: "fehlteil", label: "Fehlteil" },
  { value: "mehr_km", label: "Mehr-Kilometer" },
  { value: "service", label: "Beanspruchter Service" },
] as const;
