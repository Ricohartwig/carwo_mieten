# CarWo Mieter-App – Versionsverlauf

Kurze nummerierte Admin-/Produkt-Doku. Stand vor diesem Eintrag: **0.8.2**.

## 0.9.0 – Schaden-Audit-Log

- Beim Markieren als **behoben** (`status=geschlossen`) speichert die App zusätzlich `closed_by_email` (Admin-Login-E-Mail) neben dem bestehenden `closed_at`.
- Admin unter **Schäden**: Audit-Block je Vorgang + zentrales **Behoben-Protokoll**.
- Werkstatt-Mail und Abschluss-Zusammenfassung enthalten „Behoben von“.
- Admin-Session speichert die Login-E-Mail für nachvollziehbare Audit-Einträge.
