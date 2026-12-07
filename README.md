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
2. `supabase/schema.sql` im SQL-Editor ausführen (Tabellen, Storage-Bucket `carwo-assets`, Seed-Daten)
3. Anon Key und Service Role Key unter Project Settings → API kopieren

## Umgebungsvariablen

| Variable | Wo setzen | Zweck |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | lokal `.env.local` · Vercel | Supabase-Projekt-URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | lokal · Vercel | Anon/Public Key (Client) |
| `SUPABASE_SERVICE_ROLE_KEY` | lokal · Vercel (nur Server) | Service Role für Admin/Mieter-Serveraktionen |
| `NEXT_PUBLIC_APP_URL` | lokal · Vercel | Öffentliche App-URL für QR-/Login-Links auf dem Zugangsblatt |
| `NEXT_PUBLIC_CARWO_PHONE` | lokal · Vercel | CarWo-Hotline für `tel:` / SMS / WhatsApp im Service-Tab |
| `ADMIN_EMAIL` | lokal · Vercel | Admin-Login (E-Mail, case-insensitive) |
| `ADMIN_PASSWORD` | lokal · Vercel | Admin-Login (Passwort) |
| `SESSION_SECRET` | lokal · Vercel | Signatur der HTTP-Only Session-Cookies |

Hinweise:

- `NEXT_PUBLIC_*` sind zur Build-Zeit öffentlich sichtbar – keine Secrets dort ablegen außer bewusst öffentlichen Werten (URL, Anon Key, Telefon).
- Nach Änderung von Env-Vars auf Vercel neu deployen (Redeploy), damit Client-Bundles die neuen `NEXT_PUBLIC_*`-Werte enthalten.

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
