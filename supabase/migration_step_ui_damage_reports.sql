-- UI Redesign: Digitales Vorschaden- & Unterwegs-Schadenprotokoll
-- Additive Migration – bestehende Daten bleiben erhalten.

create table if not exists public.damage_reports (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  kind text not null
    check (kind in ('vorschaden', 'unterwegs')),
  note text not null,
  photo_url text not null,
  status text not null default 'neu'
    check (status in ('neu', 'gesehen', 'ersatzteil_bestellt')),
  created_at timestamptz not null default now()
);

create index if not exists damage_reports_booking_id_idx
  on public.damage_reports (booking_id);

create index if not exists damage_reports_status_idx
  on public.damage_reports (status);

create index if not exists damage_reports_created_at_idx
  on public.damage_reports (created_at desc);

grant select, insert, update, delete on table public.damage_reports to anon;
grant select, insert, update, delete on table public.damage_reports to authenticated;
grant select, insert, update, delete on table public.damage_reports to service_role;
