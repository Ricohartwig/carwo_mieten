/**
 * Kurzer Admin-Versionsverlauf (SemVer).
 * Nach jeder Neuerung: Eintrag ergänzen und CURRENT_APP_VERSION anheben.
 */

export type VersionItemStatus = "live" | "offen";

export type VersionItem = {
  text: string;
  /** Nur setzen, wenn gemischt live/offen in einer Version. */
  status?: VersionItemStatus;
};

export type VersionRelease = {
  version: string;
  /** Anzeigedatum Europe/Berlin, z. B. 2026-12-10 */
  date: string;
  title: string;
  items: VersionItem[];
};

/** Aktuelle App-Version für Admin-Anzeige. */
export const CURRENT_APP_VERSION = "1.1.19";

/**
 * Neueste zuerst. Historie bis 0.8.2 knapp aus gemergten Schritten;
 * 0.9.0 = Go-Live #24–#32; 0.10.0 = Vermietung & Buchung #33–#42;
 * 1.0.0 = Produkt-Release: Brand-Buchung, Ops-PDF, Flotte & Preise (#43–#48).
 */
export const VERSION_HISTORY: VersionRelease[] = [
  {
    version: "1.1.19",
    date: "2026-12-11",
    title: "Marketing-Website & SEO",
    items: [
      {
        text: "Öffentliche Vermietseiten: Start, Dresden/Leipzig/Chemnitz/Berlin, Mietklassen, Preise, Standort, FAQ, Rechtliches; Header/Footer mit Mitarbeiter-Login",
        status: "offen",
      },
      {
        text: "robots.ts + sitemap.ts; noindex Admin/Dashboard/Login; Root-Metadata Camper mieten Dresden (Domain vorerst Vercel)",
        status: "offen",
      },
      {
        text: "Restore-Tag restore-1.1.18-vor-marketing für Rollback",
        status: "offen",
      },
    ],
  },
  {
    version: "1.1.18",
    date: "2026-12-11",
    title: "Werkstatt & Auswertungen",
    items: [
      {
        text: "Pro Fahrzeug TÜV/Gasprüfung/Dichtheit/Durchsicht (jährlich); Warnung 1 Monat vorher; Überfällig-Popup; Werkstatt-Tabelle offener Arbeiten",
        status: "live",
      },
      {
        text: "Auswertungen: Auslastung in Miettagen, Mieterträge/Fahrzeug, Umsatz netto (−19% MwSt.; Preise in der App sind brutto)",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.17",
    date: "2026-12-11",
    title: "Gutscheine unter Empfehlungen",
    items: [
      {
        text: "Gutschein-Tool: an Kunden anlegen, A4-Druck, E-Mail mit Text, Einlösen/Storno; Empfehlungs-Belohnung 50 €",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.16",
    date: "2026-12-11",
    title: "Katalog & Textvorlagen",
    items: [
      {
        text: "Katalog mit Subnav; Einstellungen in Abschnitte; neuer Bereich Textvorlagen (Mails, Hinweise, Zugangsblatt)",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.15",
    date: "2026-12-11",
    title: "Auswertungen unter Exporte",
    items: [
      {
        text: "Tab Auswertungen: ≥10 Kennzahlen (Anfragen/Monat, Umsatz, Conversion, Storno, Quellen, Schäden, Bewertungen, Stammkunden u. a.)",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.14",
    date: "2026-12-11",
    title: "Mieter-CMS Folge",
    items: [
      {
        text: "Orphan-Buchungen verknüpfen/als Mieter anlegen, Kontaktdaten aus Buchung übernehmen, dichtere CRM-Liste mit Initialen und Kopieren",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.13",
    date: "2026-12-11",
    title: "Mieter-CMS verbessert",
    items: [
      {
        text: "Mieter-CRM: KPIs, Filter/Sortierung, Stammkunden-Badge, Profilvollständigkeit, Schnellkontakt, Buchungen geplant/vergangen, Duplikat-Warnung",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.12",
    date: "2026-12-11",
    title: "Kategoriebilder noch größer",
    items: [
      {
        text: "Fahrzeuge in Buchen-Kacheln deutlich skaliert (~90% Hintergrund), auch Mieter-Hero",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.11",
    date: "2026-12-11",
    title: "Kategoriebilder größer",
    items: [
      {
        text: "Freigestellte Kategoriebilder ~90% der Kachel/Heldenfläche (Buchen + Mieter)",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.10",
    date: "2026-12-11",
    title: "Kalender Ziehen und Monate",
    items: [
      {
        text: "Buchungskalender: Zeitraum per Ziehen der Tage ändern, Monate per Pfeile wechseln; Farben verfügbar/belegt/Auswahl bleiben",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.9",
    date: "2026-12-11",
    title: "Freigestellte Kategoriebilder",
    items: [
      {
        text: "Mietklassen-Heldenbilder freigestellt (PNG) in Buchen, Embed und Mieter-Ansicht; dunkler Grund ohne Crop",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.8",
    date: "2026-12-11",
    title: "Heute-Cockpit vor Ort",
    items: [
      {
        text: "Admin „Heute“: Abfahrten, Rückgaben, offene Protokolle, fällige Zahlungen und Schäden (Mobile-first)",
        status: "live",
      },
      {
        text: "Zahlungen im Heute-Cockpit über alle Buchungen (fällig/überfällig), nicht nur Tages-Traffic",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.7",
    date: "2026-12-11",
    title: "Status-Timeline Buchung",
    items: [
      {
        text: "Timeline Anfrage → bestätigt → bezahlt → übergeben → unterwegs → zurück (Mieter-Start + Admin-Buchung)",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.6",
    date: "2026-12-11",
    title: "Abschluss-Screen nach der Reise",
    items: [
      {
        text: "Start zeigt nach Mietende klaren Abschluss: Bewertung + offene Restpunkte (Schäden, Anfragen, Kaution)",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.5",
    date: "2026-12-11",
    title: "Länger bleiben mit Sofortpreis",
    items: [
      {
        text: "Verlängerungsanfrage zeigt Sofortpreis bei freiem Zeitraum; weiterhin Bestätigung durch CarWo",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.4",
    date: "2026-12-11",
    title: "Push bei Schaden-Chat",
    items: [
      {
        text: "Mieter erhält Web-Push, wenn CarWo im Schaden-Chat antwortet (Service → Werkstatt)",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.3",
    date: "2026-12-11",
    title: "AGB & Datenschutz bei Anfrage",
    items: [
      {
        text: "Öffentliche Anfrage: Pflicht-Checkbox mit Links zu carwo.de/agb und carwo.de/datenschutz",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.2",
    date: "2026-12-10",
    title: "Protokoll-Prüfer & Mitarbeiter-Accounts",
    items: [
      {
        text: "Kopfdaten: Prüfer als Checkbox (Frank, Steffen, Andreas, Rico); Login für verwaltung/werkstatt/miet/werkstatt2@carwo.de",
        status: "live",
      },
      {
        text: "Kilometer frei bis vorausgefüllt: Startstand + 250 Freikilometer je Buchungstag",
        status: "live",
      },
      {
        text: "Blue-Füllstand analog Dieselfüllmenge (Presets + Freitext)",
        status: "live",
      },
      {
        text: "Protokoll ohne Schadensskizzen/Fotos: nur Text-Vorschäden plus offene Fahrzeugschäden",
        status: "live",
      },
      {
        text: "Protokoll kompakt auf eine A4-Seite; Mieter sieht es nach Abholung unter Mein Camper",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.1",
    date: "2026-12-10",
    title: "Admin schneller + klarere Mail-Fehler",
    items: [
      {
        text: "Admin schneller; Berlin-Zeitzone für Status/Buchungsdefaults; Protokoll-Race und öffentliche Overlap-Nachprüfung; Resend-Fehler klarer",
        status: "live",
      },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-12-10",
    title: "Digitales Übergabe-/Rücknahmeprotokoll",
    items: [
      {
        text: "Mobile-first Protokoll mit zwei Phasen, Akkordeons, Skizze, Fotos, Unterschriften, Kaution und Druck; Restore-Tag restore-1.0.11",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.14",
    date: "2026-12-10",
    title: "Admin-Navigation übersichtlicher",
    items: [
      {
        text: "Linke Navigation in Gruppen (Betrieb, Kunden, Angebot, Bindung, System) mit kürzeren Labels",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.13",
    date: "2026-12-10",
    title: "Zugangsblatt mit Logo",
    items: [
      {
        text: "Kunden-Zugangsblatt: CarWo-Logo im Kopf statt Text, kompakt auf eine A4-Seite",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.12",
    date: "2026-12-10",
    title: "Zahlungserinnerung per E-Mail",
    items: [
      {
        text: "Offene Posten (Anzahlung/Rest/Kaution): Erinnerungsmail aus der Buchung; Text editierbar unter Katalog → Einstellungen",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.11",
    date: "2026-12-10",
    title: "Schadenseite kompakt",
    items: [
      {
        text: "Schadenmeldungen als kompakte Übersicht; Details, Chat und Aktionen erst nach Klick",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.10",
    date: "2026-12-10",
    title: "Buchungsübersicht mit Filtern",
    items: [
      {
        text: "Untertab Übersicht unter Buchungen: alle Vermietungen mit Sortierung und erweiterten Filtern",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.9",
    date: "2026-12-10",
    title: "Abfahrt-Protokoll kompakt",
    items: [
      {
        text: "Abfahrt-PDF: CarWo-Logo, ohne Zubehör, platzsparend für mehrere Übergaben auf A4; Wunschtag wählbar",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.8",
    date: "2026-12-10",
    title: "Schadenabschluss nur mit Rechnung",
    items: [
      {
        text: "Schaden erst „behoben“, wenn Admin bestätigt: Schadenrechnung an Kunden ausgestellt (Checkbox + Warnhinweis)",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.7",
    date: "2026-12-10",
    title: "Buchungsnummern fortlaufend",
    items: [
      {
        text: "Buchungsnummern immer fortlaufend im Format JJJJ-0001 (Admin + öffentliche Anfrage)",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.6",
    date: "2026-12-10",
    title: "Telefonpflicht bei Anfrage",
    items: [
      {
        text: "Öffentliche Camper-Anfrage: Telefon neben Name und E-Mail als Pflichtfeld; sichtbar in der Buchungsliste",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.5",
    date: "2026-12-10",
    title: "Schadenmeldung nur unterwegs",
    items: [
      {
        text: "Mieter kann Schäden in der App nur unterwegs melden – kein Vorschaden vor Abfahrt (Übergabe durch CarWo)",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.4",
    date: "2026-12-10",
    title: "Kategorie bis Abreise, Druck beim Anlegen",
    items: [
      {
        text: "Mieter-App: bis Abholtag nur Mietklasse (Videos/Kosten); konkretes Fahrzeug inkl. Maße/Kennzeichen ab Abreisetag",
        status: "live",
      },
      {
        text: "Nach Anlegen der Vermietung direkt Zugangsblatt-Druck (Kategorie-Ansicht für den Kunden)",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.3",
    date: "2026-12-10",
    title: "Kategorie-Heldenbilder",
    items: [
      {
        text: "Passende Challenger-/Caravelair-Heldenbilder je Mietklasse V1–C3 im Buchungsflow",
        status: "live",
      },
      {
        text: "C2: Heldenbild Caravelair Alba 486 (472/450 online nicht gefunden)",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.2",
    date: "2026-12-10",
    title: "Buchung nur nach Mietklasse",
    items: [
      {
        text: "Keine Fahrzeugauswahl mehr – Zuweisung des nächsten freien Campers der Kategorie",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.1",
    date: "2026-12-10",
    title: "Datumsauswahl & Übergabepauschale",
    items: [
      {
        text: "Sichtbare Datumsfelder im /buchen-Zeitraum (DE-Format + Picker)",
        status: "live",
      },
      {
        text: "Fixe Übergabepauschale 160 € je Buchung, in Admin-Einstellungen anpassbar",
        status: "live",
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-12-10",
    title: "CarWo Mieten 1.0 – Buchung, Flotte & Ops live",
    items: [
      {
        text: "Öffentlich /buchen im CarWo-Brand neu gestaltet (#44)",
        status: "live",
      },
      {
        text: "Datumsfelder im Buchungsflow wieder lesbar (#47)",
        status: "live",
      },
      {
        text: "Sticky Preisrechner, Live-Verfügbarkeitskalender, Mieter-Merge & PDF-Exporte (#46)",
        status: "live",
      },
      {
        text: "Admin: PDF-Druck für heutige Abfahrten (#45)",
        status: "live",
      },
      {
        text: "Flotte Mietklassen V1–C3 + Challenger-Bilder + Preise 2026 (#48)",
        status: "live",
      },
      {
        text: "Direktkontakt /buchen: service@carwo.de",
        status: "live",
      },
      {
        text: "Versionsverlauf Admin auf 1.0.0",
        status: "live",
      },
    ],
  },
  {
    version: "0.10.0",
    date: "2026-12-10",
    title: "Vermietung live: Buchung, Belegung, Mieter-CMS",
    items: [
      {
        text: "Vermietung: Schema, Extras, Preise und Einstellungen (#33)",
        status: "live",
      },
      {
        text: "Belegungsplan: Anlegen per Klick/Ziehen, Verschieben/Verlängern, Wochen-/Tagesansicht (#34/#36)",
        status: "live",
      },
      {
        text: "Saisonpreise, Mindesttage, belegte Tage live blocken; Ops Rückgaben & KPI-Übergaben (#36)",
        status: "live",
      },
      {
        text: "Extras, Übergabezeiten, Status, Zahlungen/Offene Posten, returned_at (#36)",
        status: "live",
      },
      {
        text: "Öffentlich /buchen: Kategorie → Zeitraum → Fahrzeug → Extras (#35/#39)",
        status: "live",
      },
      {
        text: "Embed JS/iframe für carwo.de mit CSP-Allowlist (#37)",
        status: "live",
      },
      {
        text: "Mieter-App: Zusatzleistungen und Kaution in den Kosten (#41)",
        status: "live",
      },
      {
        text: "Mieter-CMS: Stammdaten, Adresse, Buchungsverknüpfung; Dialog mit Datum & Mieter-Suche (#42)",
        status: "live",
      },
    ],
  },
  {
    version: "0.9.0",
    date: "2026-12-10",
    title: "Admin-Pflege, Navigation & Buchungs-Schutz",
    items: [
      {
        text: "Admin-Versionsverlauf (diese Seite, #31)",
        status: "live",
      },
      {
        text: "Mieter-Header: nur Logo-Icon, Begrüßung größer (#24)",
        status: "live",
      },
      {
        text: "Kurze Camper-Namen (Marke + Typ) in der DB (#25)",
        status: "live",
      },
      {
        text: "Mein Camper nur Fahrzeuginfos; Service mit Werkstatt & Angebote (#26)",
        status: "live",
      },
      {
        text: "Admin-Fahrzeugpflege: Sortierung + Medien ohne externe Links (#27)",
        status: "live",
      },
      {
        text: "Admin: offene Schäden, heutige Abfahrten, Rücknahme, Fahrzeughistorie (#28)",
        status: "live",
      },
      {
        text: "Interne Buchungsnotizen nur im Admin (#29)",
        status: "live",
      },
      {
        text: "Doppelbuchungs-Warnung bei überlappenden Terminen (#30)",
        status: "live",
      },
      {
        text: "Schaden-Audit-Log: wer auf behoben gesetzt hat (#32)",
        status: "live",
      },
    ],
  },
  {
    version: "0.8.2",
    date: "2026-12-08",
    title: "Was ist neu nach App-Update",
    items: [
      { text: "Schaden-Chat mit Foto-Thread und Werkstatt-Mail" },
      { text: "Grundrisse Tag/Nacht aus Galerie-Fotos" },
      { text: "Mietmobile-Import: lokale Fahrzeugfotos, Kategorie offen" },
    ],
  },
  {
    version: "0.8.1",
    date: "2026-12-08",
    title: "Go-Live-Politur",
    items: [
      { text: "Landing: dunkler Hero, offizielles CarWo-Logo" },
      { text: "Kunden-E-Mail Pflicht, Push-Opt-in prominenter" },
      { text: "Reise-Impulse: Timing im Admin editierbar" },
      { text: "Mietklassen-Codes V1/A/T/I/C app-weit" },
      { text: "Europa-Notruf landesspezifisch; SMS-Standort entfernt" },
      { text: "Mieter-Login: Zurück zur Startseite" },
    ],
  },
  {
    version: "0.8.0",
    date: "2026-12-08",
    title: "Impulse, UI & Bewertungen",
    items: [
      { text: "Zeitgesteuerte Reise-Impulse (Push & E-Mail)" },
      { text: "UI-Redesign: 4-Tab-Nav, Branding, Zusatzmodule" },
      { text: "1-Klick Google-Bewertungs-Filter (Review-Router)" },
    ],
  },
  {
    version: "0.7.0",
    date: "2026-12-08",
    title: "Cashback & Empfehlungen",
    items: [
      { text: "Mietpreis-Cashback-Rechner und Verkaufs-Rückruf" },
      { text: "Empfehlungscode „Freunde werben Freunde“" },
    ],
  },
  {
    version: "0.6.0",
    date: "2026-12-07",
    title: "Service & PWA",
    items: [
      { text: "Service-Tab mit Checklisten und Soforthilfe" },
      { text: "Offline/PWA-Grundlage und Deploy-Doku" },
    ],
  },
  {
    version: "0.5.0",
    date: "2026-12-07",
    title: "Tipps, Leads & Admin-Login",
    items: [
      { text: "Tipps & Kauf sowie Lead-Erfassung" },
      { text: "Admin-Login per E-Mail" },
    ],
  },
  {
    version: "0.4.0",
    date: "2026-12-07",
    title: "Mieter-Dashboard",
    items: [{ text: "Mieter-Login und mobiles Dashboard" }],
  },
  {
    version: "0.3.0",
    date: "2026-12-07",
    title: "Vermietungsverwaltung",
    items: [
      { text: "Buchungen, Freischaltcodes und QR-Zugangsblatt" },
    ],
  },
  {
    version: "0.2.0",
    date: "2026-12-07",
    title: "Admin & Fuhrpark",
    items: [
      { text: "Admin-Auth, Fuhrpark und YouTube-Videothek" },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-07",
    title: "Fundament",
    items: [
      { text: "Architektur, Datenbank, PWA und Design-System" },
    ],
  },
];
