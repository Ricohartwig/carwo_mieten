export type RentalTip = {
  id: string;
  title: string;
  summary: string;
  points: string[];
};

/** Praxis-Tipps für den Tab „Tipps & Kauf“. */
export const RENTAL_TIPS: RentalTip[] = [
  {
    id: "beladung",
    title: "Beladung & Gewicht",
    summary: "Schweres nach unten, Nutzlast im Blick behalten.",
    points: [
      "Schwere Gegenstände möglichst tief und nah an den Achsen verstauen.",
      "Nutzlast und zGG deines Fahrzeugs prüfen – Überladung kostet Fahrstabilität.",
      "Fahrräder und Außenboxen belasten die Hinterachse besonders stark.",
      "Vor der Abfahrt Türen, Klappen und Gasflaschenfächer nochmals kontrollieren.",
    ],
  },
  {
    id: "gas",
    title: "Gas & Heizung",
    summary: "Flasche, Absperrhahn und Lüftung sicher bedienen.",
    points: [
      "Gasflasche fest verzurren und Ventil nur bei Bedarf öffnen.",
      "Beim Tanken oder in geschlossenen Hallen Gas vollständig absperren.",
      "Heizung und Boiler laut Fahrzeugvideo starten – nie ohne Frischluftzufuhr.",
      "Bei Gasgeruch: Flasche zu, Fenster auf, nicht schalten – CarWo oder Notdienst rufen.",
    ],
  },
  {
    id: "markise",
    title: "Markise & Außenleben",
    summary: "Nur bei ruhigem Wetter, immer wieder einfahren.",
    points: [
      "Markise nur bei wenig Wind ausfahren und Stützen sicher abstellen.",
      "Bei aufkommendem Wetter sofort einfahren – Schäden gehen schnell.",
      "Markisentuch trocken einrollen, damit kein Schimmel entsteht.",
      "Campingmöbel und Kabel so legen, dass niemand stolpert.",
    ],
  },
  {
    id: "autark",
    title: "Autark: Strom & Solar",
    summary: "Bordbatterie schonen, Landstrom richtig anschließen.",
    points: [
      "Große Verbraucher (Heizung, Boiler, Klimaanlage) nur mit ausreichend Kapazität nutzen.",
      "Landstrom-Kabel spannungsfrei einstecken und FI-Schutz beachten.",
      "Solar unterstützt – bei Schatten oder Regen reicht oft nur der Bordakku.",
      "Abends Lichter und USB-Verbraucher aus, wenn du wirklich autark bleiben willst.",
    ],
  },
  {
    id: "wasser-wc",
    title: "Wasser & WC",
    summary: "Tanks, Pumpe und Kassette ohne Panik bedienen.",
    points: [
      "Frischwassertank nur an Trinkwasserstellen befüllen, Deckel sauber halten.",
      "Grauwasser rechtzeitig leeren – nicht auf dem Stellplatz auslaufen lassen.",
      "WC-Kassette mit Chemie vorbereiten und an Entsorgungsstationen leeren.",
      "Frostgefahr: Leitungen entleeren bzw. Heizung anlassen, wenn es nachts kalt wird.",
    ],
  },
  {
    id: "fahren",
    title: "Fahren & Alltag",
    summary: "Maße, Tempo und Pausen für entspannte Etappen.",
    points: [
      "Höhe, Breite und Länge vor Parkhäusern, Alleen und Fähren prüfen.",
      "Mehr Bremsweg und ruhigeres Lenken – der Aufbau reagiert auf Seitenwind.",
      "Alle 2–3 Stunden Pause: Sitze, Gurtpflicht und Ladung nochmals checken.",
      "Rückfahrt nach Dresden frühzeitig planen (Tanken, Gas, Entsorgung).",
    ],
  },
];
