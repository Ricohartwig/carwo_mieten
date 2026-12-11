import {
  MIETKLASSE_CODES,
  MIETKLASSE_FAMILY_LABELS,
  MIETKLASSE_HERO_IMAGE,
  MIETKLASSE_MODEL_LABELS,
  type MietklasseCode,
  type MietklasseFamily,
} from "@/lib/mietklassen";

export type MarketingFamilySlug =
  | "kastenwagen"
  | "alkoven"
  | "teilintegriert"
  | "vollintegriert"
  | "wohnwagen";

export type MarketingClassPage = {
  slug: MarketingFamilySlug;
  family: MietklasseFamily;
  title: string;
  headline: string;
  description: string;
  codes: MietklasseCode[];
};

export const MARKETING_CLASS_PAGES: MarketingClassPage[] = [
  {
    slug: "kastenwagen",
    family: "V",
    title: "Kastenwagen & Campervan mieten",
    headline: "Kompakt durch Dresden und die Sächsische Schweiz",
    description:
      "Wendige Campervans der Klasse V – ideal für Paare und Spontane. Abholung am Galgenberg in Dresden.",
    codes: MIETKLASSE_CODES.filter((c) => c.startsWith("V")),
  },
  {
    slug: "alkoven",
    family: "A",
    title: "Alkoven-Camper mieten",
    headline: "Platz oben, Komfort unten",
    description:
      "Alkoven-Modelle mit Extra-Schlafplatz – stark für Familien. Vermietung ab Dresden.",
    codes: MIETKLASSE_CODES.filter((c) => c.startsWith("A")),
  },
  {
    slug: "teilintegriert",
    family: "T",
    title: "Teilintegrierte Camper mieten",
    headline: "Allrounder für längere Touren",
    description:
      "Teilintegrierte Wohnmobile mit guter Ausstattung – von Dresden aus Richtung Erzgebirge, Polen oder Tschechien.",
    codes: MIETKLASSE_CODES.filter((c) => c.startsWith("T")),
  },
  {
    slug: "vollintegriert",
    family: "I",
    title: "Vollintegrierte Camper mieten",
    headline: "Mehr Raum, mehr Komfort",
    description:
      "Vollintegrierte Modelle für entspanntes Reisen – Abholung bei CarWo in Dresden.",
    codes: MIETKLASSE_CODES.filter((c) => c.startsWith("I")),
  },
  {
    slug: "wohnwagen",
    family: "C",
    title: "Wohnwagen mieten",
    headline: "Wohnwagen für Station und Tour",
    description:
      "Wohnwagen der CarWo-Klassen C1–C3 – Abholung und Rückgabe am Standort Dresden.",
    codes: MIETKLASSE_CODES.filter((c) => c.startsWith("C")),
  },
];

export function getMarketingClassBySlug(
  slug: string,
): MarketingClassPage | undefined {
  return MARKETING_CLASS_PAGES.find((page) => page.slug === slug);
}

export function marketingClassCards() {
  return MARKETING_CLASS_PAGES.map((page) => {
    const heroCode = page.codes[0];
    return {
      ...page,
      familyLabel: MIETKLASSE_FAMILY_LABELS[page.family],
      heroImage: heroCode ? MIETKLASSE_HERO_IMAGE[heroCode] : null,
      models: page.codes.map((code) => ({
        code,
        model: MIETKLASSE_MODEL_LABELS[code],
        image: MIETKLASSE_HERO_IMAGE[code],
      })),
    };
  });
}
