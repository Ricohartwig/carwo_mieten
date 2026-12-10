-- Schaden erst abschließbar nach Bestätigung der Kundenrechnung.
alter table public.damage_reports
  add column if not exists invoice_confirmed_at timestamptz,
  add column if not exists invoice_confirmed_by_email text;

comment on column public.damage_reports.invoice_confirmed_at is
  'Zeitpunkt der Bestätigung: Schadenrechnung an Kunden ausgestellt';
comment on column public.damage_reports.invoice_confirmed_by_email is
  'Admin, der die Rechnungsausstellung bestätigt hat';
