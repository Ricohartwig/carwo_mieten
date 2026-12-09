-- Admin: Rücknahme (returned_at) + Schadensart „ruecknahme“
-- Additive Migration – bestehende Daten und Chat-Flow bleiben erhalten.

alter table public.bookings
  add column if not exists returned_at timestamptz;

create index if not exists bookings_returned_at_idx
  on public.bookings (returned_at);

create index if not exists bookings_start_date_idx
  on public.bookings (start_date);

alter table public.damage_reports
  drop constraint if exists damage_reports_kind_check;

alter table public.damage_reports
  add constraint damage_reports_kind_check
  check (kind in ('vorschaden', 'unterwegs', 'ruecknahme'));
