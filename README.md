# CarWo Mieter-App

Progressive Web App für die Wohnmobil- und Wohnwagenvermietung von **CarWo Dresden**.

## Stack

- Next.js (App Router) · TypeScript · Tailwind CSS
- Supabase · lucide-react
- Native PWA (Manifest + Service Worker)

## Lokal starten

```bash
cp .env.example .env.local
# Werte aus dem Supabase-Projekt eintragen
npm install
npm run dev
```

## Datenbank

`supabase/schema.sql` im Supabase SQL-Editor ausführen (Tabellen, Storage-Bucket `carwo-assets`, Seed-Daten inkl. Testbuchung `CW-2026-101` / `CARWO6`).

## Vercel-Env

| Variable | Zweck |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase-Projekt-URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon/Public Key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role (nur Server) |
| `ADMIN_EMAIL` | Admin-Login (E-Mail, case-insensitive) |
| `ADMIN_PASSWORD` | Admin-Login (Passwort) |
| `SESSION_SECRET` | Session-Cookies |

## Scripts

- `npm run dev` – Entwicklung
- `npm run build` – Produktionsbuild
- `npm start` – Build lokal starten
