# CarWo Mieter-App – Versionsverlauf

Kurze nummerierte Admin-/Produkt-Doku. Aktuell: **1.0.3**.

Die Admin-Anzeige speist sich aus `src/lib/admin/version-history.ts`.

## 1.0.3 – Kategorie-Heldenbilder

- Heldenbilder je Mietklasse (Challenger V217/C194/C387/S194/260/317/Vollintegriert, Caravelair Alba 400/486/496) im öffentlichen Buchungsflow.
- C2: Heldenbild Alba 486 (472/450 online nicht gefunden).

## 1.0.2 – Buchung nur nach Mietklasse

- Keine öffentliche Fahrzeugauswahl; bei Anfrage automatische Zuweisung des nächsten freien Fahrzeugs der Kategorie.

## 1.0.1 – Datumsauswahl & Übergabepauschale

- Sichtbare Datumsfelder im Zeitraum-Schritt (deutsches Format + nativer Picker).
- Fixe Übergabepauschale 160 € je Buchung; Admin: Katalog-Einstellungen.

## 1.0.0 – CarWo Mieten 1.0 – Buchung, Flotte & Ops live

- **/buchen Brand-UI (#44)** und lesbare Datumsfelder (#47).
- Sticky Preisrechner, Live-Kalender, Mieter-Merge & PDF-Exporte (#46).
- Admin PDF-Druck heutige Abfahrten (#45).
- Flotte Mietklassen V1–C3, Challenger-Bilder, Preise 2026 (#48).
- Direktkontakt `service@carwo.de`; Versionsstand 1.0.0.

## 0.10.0 – Vermietung live: Buchung, Belegung, Mieter-CMS

- **Vermietung (#33/#36):** Schema, Extras, Saisonpreise, Mindesttage, Übergabezeiten, Status, Zahlungen/Offene Posten, `returned_at`.
- **Belegungsplan (#34/#36):** Anlegen per Klick/Ziehen, Verschieben/Verlängern, Wochen-/Tagesansicht, belegte Tage live blocken; Ops „heutige Rückgaben“ und KPI-Übergaben.
- **Öffentlich /buchen (#35/#39):** Kategorie → Zeitraum → Fahrzeug → Extras; Embed für carwo.de (#37).
- **Mieter-App (#41):** Zusatzleistungen und Kaution in den Kosten.
- **Mieter-CMS (#42):** Stammdaten, Adresse, Buchungsverknüpfung; Belegungsplan-Dialog mit Datumsänderung und Mieter-Suche/Neuanlage.

## 0.9.0 – Admin-Pflege & Schaden-Audit

- Admin-Versionsverlauf (#31).
- Mieter-Header, kurze Camper-Namen, Mein Camper / Service (#24–#26).
- Admin-Fahrzeugpflege, offene Schäden, Abfahrten, Rücknahme, Historie (#27/#28).
- Interne Buchungsnotizen, Doppelbuchungs-Warnung (#29/#30).
- Schaden-Audit-Log: `closed_by_email` beim Markieren als behoben (#32).
