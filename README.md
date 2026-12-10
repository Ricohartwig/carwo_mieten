# CarWo Mieter-App

Progressive Web App für die Wohnmobil- und Wohnwagenvermietung von **CarWo Dresden** (Am Galgenberg 46, 01257 Dresden).

Mieter melden sich mit Buchungsnummer und Freischaltcode an und erhalten Erklärvideos, Technikdaten, Tipps, Kauf-/Verlängerungsanfragen sowie Service-Funktionen (Checklisten, GPS-Pannenhilfe, Dresden-Rückgabe-Guide). Mitarbeiter pflegen Fuhrpark, Videos, Vermietungen und Leads im Admin-Bereich.

## Stack

- Next.js (App Router) · TypeScript · Tailwind CSS
- Supabase (`@supabase/supabase-js`, `@supabase/ssr`) · lucide-react
- Native PWA (Manifest, Service Worker, Offline-Seite `/offline`)

## Lokal starten

```bash
cp .env.example .env.local
# Werte aus Supabase / Vercel eintragen (siehe Tabelle unten)
npm install
npm run dev
```

App: [http://localhost:3000](http://localhost:3000) · Testbuchung (nach Schema-Seed): `CW-2026-101` / `CARWO6`

## Datenbank (Supabase)

1. Projekt öffnen: [Supabase Dashboard](https://supabase.com/dashboard/project/auoxkasdxrtbrqmuiqmj)
2. `supabase/schema.sql` im SQL-Editor ausführen (Tabellen, Storage-Bucket `carwo-assets`, Seed-Daten) – oder additive Steps `migration_step7.sql` … `migration_step10.sql`
3. Anon Key und Service Role Key unter Project Settings → API kopieren
4. Schritt 9: `supabase/migration_step9.sql` (Reise-Impulse, Push-Subscriptions, Logs + GRANTs)
5. Schritt 10: `supabase/migration_step10.sql` (`reviews_feedback` + GRANTs)

## Umgebungsvariablen

| Variable | Wo setzen | Zweck |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | lokal `.env.local` · Vercel | Supabase-Projekt-URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | lokal · Vercel | Anon/Public Key (Client) |
| `SUPABASE_SERVICE_ROLE_KEY` | lokal · Vercel (nur Server) | Service Role für Admin/Mieter-Serveraktionen |
| `NEXT_PUBLIC_APP_URL` | lokal · Vercel | Öffentliche App-URL für QR-/Login-Links auf dem Zugangsblatt |
| `NEXT_PUBLIC_CARWO_PHONE` | lokal · Vercel | CarWo-Hotline für `tel:` / WhatsApp im Service-Tab |
| `ADMIN_EMAIL` | lokal · Vercel | Legacy-Admin-Login (E-Mail, case-insensitive) |
| `ADMIN_PASSWORD` | lokal · Vercel | Legacy-Admin-Login (Passwort) |
| `ADMIN_USERS_JSON` | lokal · Vercel | Mehrere Mitarbeiter-Accounts als JSON `[{email,password,name?}]` |
| `SESSION_SECRET` | lokal · Vercel | Signatur der HTTP-Only Session-Cookies |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | lokal · Vercel | Öffentlicher VAPID-Key für Web Push (Opt-In im Dashboard) |
| `VAPID_PRIVATE_KEY` | lokal · Vercel (nur Server) | Privater VAPID-Key für Push-Versand |
| `VAPID_SUBJECT` | lokal · Vercel | VAPID-Subject (z. B. `mailto:service@carwo.de`) |
| `RESEND_API_KEY` | lokal · Vercel (nur Server) | Resend API-Key für Reise-Impulse per E-Mail (optional) |
| `RESEND_FROM_EMAIL` | lokal · Vercel | Absender für Impulse-Mails (Domain bei Resend verifizieren) |
| `CRON_SECRET` | lokal · Vercel | Bearer-Secret für `/api/cron/journey-impulses` (Vercel Cron) |
| `NEXT_PUBLIC_CARWO_GOOGLE_REVIEW_URL` | lokal · Vercel | Direkter Google-Bewertungslink (5-Sterne-Weiterleitung); Fallback: Google-Suche „CarWo Dresden Bewertungen“ |

Hinweise:

- `NEXT_PUBLIC_*` sind zur Build-Zeit öffentlich sichtbar – keine Secrets dort ablegen außer bewusst öffentlichen Werten (URL, Anon Key, Telefon, VAPID Public Key, Google-Review-URL).
- Nach Änderung von Env-Vars auf Vercel neu deployen (Redeploy), damit Client-Bundles die neuen `NEXT_PUBLIC_*`-Werte enthalten.
- VAPID-Keys erzeugen: `npx web-push generate-vapid-keys`. Ohne Keys bleibt der Push-Opt-In unsichtbar; ohne `RESEND_API_KEY` werden E-Mails übersprungen.
- Stündlicher Cron: `vercel.json` → `0 * * * *` auf `/api/cron/journey-impulses`. Manuell auch aus dem Admin unter **Reise-Impulse**.
- Ohne `NEXT_PUBLIC_CARWO_GOOGLE_REVIEW_URL` öffnet der 5-Sterne-Button die Google-Suche nach CarWo Dresden Bewertungen.

## Vercel-Deploy

Projekt: [carwo_mietapp auf Vercel](https://vercel.com/ricohartwigs-projects/carwo_mietapp)

1. GitHub-Repo `Ricohartwig/carwo_mieten` mit dem Vercel-Projekt verknüpfen (Production Branch z. B. `main`)
2. Alle Variablen aus der Tabelle oben unter **Settings → Environment Variables** setzen (Production + Preview)
3. Besonders prüfen: `NEXT_PUBLIC_APP_URL` (Produktions-Domain) und `NEXT_PUBLIC_CARWO_PHONE` (erreichbare Hotline)
4. Deploy über Push auf den Production-Branch oder manuelles Redeploy im Dashboard
5. Nach dem ersten Deploy: `/manifest.webmanifest`, Icons und Service Worker (`/sw.js`) im Browser prüfen; PWA auf dem Home-Bildschirm testen

## Scripts

- `npm run dev` – Entwicklungsserver
- `npm run build` – Produktionsbuild
- `npm start` – Build lokal starten
- `npm run lint` – ESLint

## PWA / Offline

- Manifest: `src/app/manifest.ts` → `/manifest.webmanifest`
- Icons: `/icon-192x192.png`, `/icon-512x512.png`, `/apple-touch-icon.png`
- Service Worker: `public/sw.js` (Network-First für HTML, Cache-First für Assets; YouTube & Supabase werden nicht gecacht)
- Offline-Fallback: `/offline`
