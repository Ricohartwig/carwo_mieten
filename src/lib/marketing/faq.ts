export type MarketingFaq = {
  id: string;
  question: string;
  answer: string;
};

/** Öffentliche Marketing-FAQ (Einwände + Long-Tail Dresden). */
export const MARKETING_FAQS: MarketingFaq[] = [
  {
    id: "fuehrerschein",
    question: "Welchen Führerschein brauche ich?",
    answer:
      "Die meisten unserer Camper fährst du mit Führerschein Klasse B. Details zur jeweiligen Mietklasse siehst du im Buchungsflow und auf dem Zugangsblatt.",
  },
  {
    id: "mindestmietdauer",
    question: "Gibt es eine Mindestmietdauer?",
    answer:
      "Ja – aktuell in der Regel fünf Tage. Kürzere Zeiträume sind als Anfrage möglich; wir melden uns dann persönlich.",
  },
  {
    id: "abholung",
    question: "Wo hole ich den Camper ab?",
    answer:
      "Abholung und Rückgabe erfolgen bei CarWo, Am Galgenberg 46, 01257 Dresden. Typisch Abholung nachmittags, Rückgabe vormittags.",
  },
  {
    id: "kaution",
    question: "Wie hoch sind Anzahlung und Kaution?",
    answer:
      "Anzahlung und Kaution werden im Buchungsprozess bzw. in der Bestätigung klar ausgewiesen. Die Kaution hinterlegst du in der Regel am Abholtag.",
  },
  {
    id: "last-minute",
    question: "Kann ich kurzfristig oder last minute mieten?",
    answer:
      "Wenn die gewünschte Mietklasse frei ist: ja. Prüfe einfach die Verfügbarkeit unter „Camper mieten“ – wir bestätigen zeitnah.",
  },
  {
    id: "aus-leipzig-berlin",
    question: "Komme ich aus Leipzig, Chemnitz oder Berlin?",
    answer:
      "Ja. Die Abholung bleibt in Dresden. Viele Gäste reisen mit Bahn oder Auto an und starten von dort in die Sächsische Schweiz, das Erzgebirge oder Richtung Osten.",
  },
  {
    id: "haustiere",
    question: "Sind Haustiere erlaubt?",
    answer:
      "Das hängt von Fahrzeug und Buchung ab. Schreib uns bei der Anfrage dazu – wir klären es transparent vor der Bestätigung.",
  },
  {
    id: "versicherung",
    question: "Ist eine Versicherung enthalten?",
    answer:
      "Unsere Vermietung läuft mit den üblichen Versicherungspaketen für Wohnmobile. Selbstbeteiligung und Details stehen in AGB und Buchungsunterlagen.",
  },
  {
    id: "app",
    question: "Was ist die Mieter-App?",
    answer:
      "Nach der Buchung erhältst du Zugang zum digitalen Guide: Videos, Technikdaten, Service und Unterwegs-Hilfe – direkt auf dem Smartphone.",
  },
  {
    id: "preise",
    question: "Sind die Preise brutto oder netto?",
    answer:
      "Die angezeigten Mietpreise sind Bruttopreise inkl. MwSt. Netto-Auswertungen nutzen wir intern – für dich zählt der transparente Bruttopreis.",
  },
];

export const MARKETING_FAQ_TEASER_IDS = [
  "abholung",
  "mindestmietdauer",
  "fuehrerschein",
  "aus-leipzig-berlin",
] as const;
