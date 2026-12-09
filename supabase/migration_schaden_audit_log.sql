-- Schaden-Audit: wer hat auf „geschlossen/behoben“ gesetzt
-- Additive Migration – bestehende Meldungen bleiben erhalten.

alter table public.damage_reports
  add column if not exists closed_by_email text;

create index if not exists damage_reports_closed_at_idx
  on public.damage_reports (closed_at desc nulls last);

create index if not exists damage_reports_closed_by_email_idx
  on public.damage_reports (closed_by_email);
