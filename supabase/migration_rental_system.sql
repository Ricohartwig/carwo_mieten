-- Mietsystem 0.9.0 Stufe A: Extras, Kategorie-Tagessätze, Einstellungen, Buchungs-Extras
-- Keine Seed-Preise: Admin pflegt Beträge. Bestehende vehicles/bookings bleiben Basis.

-- ---------------------------------------------------------------------------
-- bookings erweitern (Zeiten, Quelle, Status für Embed/öffentlich)
-- ---------------------------------------------------------------------------
alter table public.bookings
  add column if not exists start_time time,
  add column if not exists end_time time,
  add column if not exists source text not null default 'admin',
  add column if not exists booking_status text not null default 'confirmed';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'bookings_source_check'
  ) then
    alter table public.bookings
      add constraint bookings_source_check
      check (source in ('admin', 'public', 'embed'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'bookings_booking_status_check'
  ) then
    alter table public.bookings
      add constraint bookings_booking_status_check
      check (booking_status in ('confirmed', 'anfrage', 'storniert'));
  end if;
end $$;

create index if not exists bookings_source_idx on public.bookings (source);
create index if not exists bookings_booking_status_idx on public.bookings (booking_status);
create index if not exists bookings_vehicle_dates_idx
  on public.bookings (vehicle_id, start_date, end_date);

-- ---------------------------------------------------------------------------
-- rental_extras (Zubehör / Zusatzleistungen)
-- ---------------------------------------------------------------------------
create table if not exists public.rental_extras (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10, 2) not null default 0
    check (price >= 0),
  pricing_type text not null default 'once'
    check (pricing_type in ('once', 'per_day', 'per_booking')),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists rental_extras_sort_idx
  on public.rental_extras (sort_order asc, name asc);
create index if not exists rental_extras_active_idx
  on public.rental_extras (is_active);

-- ---------------------------------------------------------------------------
-- rental_category_rates (Tagessatz je Mietklasse; Betrag optional bis Admin setzt)
-- ---------------------------------------------------------------------------
create table if not exists public.rental_category_rates (
  category text primary key
    check (
      category in (
        'V1', 'A1', 'A2', 'T1', 'T2', 'T3', 'I1', 'C1', 'C2', 'C3', 'offen'
      )
    ),
  daily_rate numeric(10, 2)
    check (daily_rate is null or daily_rate >= 0),
  updated_at timestamptz not null default now()
);

insert into public.rental_category_rates (category)
values
  ('V1'), ('A1'), ('A2'), ('T1'), ('T2'), ('T3'),
  ('I1'), ('C1'), ('C2'), ('C3'), ('offen')
on conflict (category) do nothing;

-- ---------------------------------------------------------------------------
-- rental_settings (Schlüssel/Wert; keine erfundenen Preise)
-- ---------------------------------------------------------------------------
create table if not exists public.rental_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.rental_settings (key, value)
values
  ('station_name', 'CarWo'),
  ('default_pickup_time', '15:00'),
  ('default_return_time', '11:00'),
  ('pickup_window_start', '15:00'),
  ('pickup_window_end', '18:00'),
  ('return_window_start', '10:00'),
  ('return_window_end', '11:00'),
  ('deposit_eur', ''),
  ('contact_name', 'CarWo Frank Pfeiffer'),
  ('contact_email', 'office@carwo.de'),
  ('payment_note', 'Online-Zahlung folgt später; Buchung zunächst als Anfrage.'),
  ('embed_allowed_origins', 'https://carwo.de,https://www.carwo.de')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- booking_extras (Snapshot-Preis zum Buchungszeitpunkt)
-- ---------------------------------------------------------------------------
create table if not exists public.booking_extras (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  extra_id uuid not null references public.rental_extras (id) on delete restrict,
  quantity int not null default 1 check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  created_at timestamptz not null default now(),
  unique (booking_id, extra_id)
);

create index if not exists booking_extras_booking_idx
  on public.booking_extras (booking_id);
