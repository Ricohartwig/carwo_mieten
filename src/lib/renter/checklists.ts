import { isWohnwagenMietklasse } from "@/lib/mietklassen";
import type { VehicleCategory } from "@/types/database";

export type ChecklistId = "departure" | "campsite" | "return";

export type ChecklistItemDef = {
  id: string;
  label: string;
  /** Nur bei Wohnwagen anzeigen */
  wohnwagenOnly?: boolean;
};

export type ChecklistDef = {
  id: ChecklistId;
  title: string;
  summary: string;
  items: ChecklistItemDef[];
};

export const CHECKLISTS: ChecklistDef[] = [
  {
    id: "departure",
    title: "Vor Abfahrt",
    summary: "Sicher starten – Technik, Ladung und Dokumente prüfen.",
    items: [
      { id: "dep-docs", label: "Führerschein, Fahrzeugpapiere und App-Zugang bereitlegen" },
      { id: "dep-tires", label: "Reifendruck und Sichtprüfung (inkl. Reserverad) erledigt" },
      { id: "dep-lights", label: "Licht, Blinker, Bremslicht und Hupe getestet" },
      { id: "dep-load", label: "Ladung gesichert, schwere Gegenstände tief und mittig verstaut" },
      { id: "dep-gas", label: "Gasflasche fest verzurrt; Ventil und Absperrhahn geprüft" },
      { id: "dep-water", label: "Frischwasser gefüllt, Abwassertank und Toilette geleert/bereit" },
      { id: "dep-hatches", label: "Fenster, Dachluken, Klappen und Markise geschlossen" },
      { id: "dep-fridge", label: "Kühlschrank verriegelt, Türen und Schubladen fixiert" },
      {
        id: "dep-hitch",
        label: "Deichsel, Kupplung, Abreißseil und Stützrad geprüft",
        wohnwagenOnly: true,
      },
      {
        id: "dep-lights-trailer",
        label: "Steckverbindung und Beleuchtung am Wohnwagen getestet",
        wohnwagenOnly: true,
      },
    ],
  },
  {
    id: "campsite",
    title: "Am Stellplatz",
    summary: "Ankommen, aufbauen und sicher anschließen.",
    items: [
      { id: "camp-level", label: "Fahrzeug/Wohnwagen eben und stabil abgestellt" },
      { id: "camp-brake", label: "Handbremse angezogen, Unterlegkeile gesetzt falls nötig" },
      { id: "camp-power", label: "Landstrom / CEE-Kabel und Absicherung geprüft" },
      { id: "camp-water", label: "Wasseranschluss und Abwasserführung korrekt gelegt" },
      { id: "camp-gas", label: "Gas nur bei Bedarf geöffnet, Lüftung frei" },
      { id: "camp-awning", label: "Markise nur bei ruhigem Wetter, Stützen gesichert" },
      { id: "camp-steps", label: "Trittstufe / Einstieg sicher und beleuchtet" },
      {
        id: "camp-supports",
        label: "Stützen und Deichselstütze belasten das Fahrzeug gleichmäßig",
        wohnwagenOnly: true,
      },
      {
        id: "camp-nosewheel",
        label: "Stützrad entlastet / hochgedreht, Kupplung entriegelt vom Zugfahrzeug",
        wohnwagenOnly: true,
      },
    ],
  },
  {
    id: "return",
    title: "Vor Rückgabe",
    summary: "Sauber und vollgetankt zurück nach Dresden.",
    items: [
      { id: "ret-waste", label: "Abwasser und Toilettenkassette geleert und gespült" },
      { id: "ret-fresh", label: "Frischwasser nach Absprache geleert oder belassen" },
      { id: "ret-fuel", label: "Kraftstoff / AdBlue nach Mietbedingungen aufgefüllt" },
      { id: "ret-gas", label: "Gasflasche zugedreht und Fach verriegelt" },
      { id: "ret-clean", label: "Innenraum besenrein, Kühlschrank leer und aus" },
      { id: "ret-damage", label: "Schäden oder fehlendes Zubehör notiert / CarWo informiert" },
      { id: "ret-keys", label: "Schlüssel, Fernbedienungen und Papiere zusammengelegt" },
      { id: "ret-navi", label: "Route nach Am Galgenberg 46, Dresden geplant" },
      {
        id: "ret-trailer",
        label: "Wohnwagen-Kupplung, Seil und Stecker für Rückfahrt vorbereitet",
        wohnwagenOnly: true,
      },
    ],
  },
];

export type ChecklistStorageState = Record<ChecklistId, Record<string, boolean>>;

export function emptyChecklistState(): ChecklistStorageState {
  return {
    departure: {},
    campsite: {},
    return: {},
  };
}

export function checklistStorageKey(bookingNumber: string): string {
  return `carwo_checklist_${bookingNumber}`;
}

export function itemsForCategory(
  checklist: ChecklistDef,
  category: VehicleCategory,
): ChecklistItemDef[] {
  const isWohnwagen = isWohnwagenMietklasse(category);
  return checklist.items.filter((item) => !item.wohnwagenOnly || isWohnwagen);
}

export function parseChecklistState(raw: string | null): ChecklistStorageState {
  if (!raw) return emptyChecklistState();
  try {
    const parsed = JSON.parse(raw) as Partial<ChecklistStorageState>;
    return {
      departure: parsed.departure ?? {},
      campsite: parsed.campsite ?? {},
      return: parsed.return ?? {},
    };
  } catch {
    return emptyChecklistState();
  }
}
