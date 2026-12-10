-- Saisonfenster (pro Jahr) und Tagessätze (pro Mietklasse × Saison × Jahr)
-- Ablauf: Sparsaison → Vorsaison → Hauptsaison → Nachsaison → Sparsaison

create table if not exists public.rental_season_windows (
  id uuid primary key default gen_random_uuid(),
  year int not null check (year >= 2000 and year <= 2100),
  season_key text not null check (
    season_key in (
      'sparsaison_1',
      'vorsaison',
      'hauptsaison',
      'nachsaison',
      'sparsaison_2'
    )
  ),
  start_date date not null,
  end_date date not null,
  sort_order int not null default 0,
  updated_at timestamptz not null default now(),
  unique (year, season_key),
  check (end_date >= start_date)
);

create index if not exists rental_season_windows_year_idx
  on public.rental_season_windows (year, sort_order);

create table if not exists public.rental_season_rates (
  id uuid primary key default gen_random_uuid(),
  year int not null check (year >= 2000 and year <= 2100),
  category text not null check (
    category in (
      'V1', 'A1', 'A2', 'T1', 'T2', 'T3', 'I1', 'C1', 'C2', 'C3', 'offen'
    )
  ),
  season_key text not null check (
    season_key in (
      'sparsaison_1',
      'vorsaison',
      'hauptsaison',
      'nachsaison',
      'sparsaison_2'
    )
  ),
  daily_rate numeric(10, 2) check (daily_rate is null or daily_rate >= 0),
  updated_at timestamptz not null default now(),
  unique (year, category, season_key)
);

create index if not exists rental_season_rates_year_cat_idx
  on public.rental_season_rates (year, category);

-- Standardfenster 2026 (editierbar im Admin)
insert into public.rental_season_windows
  (year, season_key, start_date, end_date, sort_order)
values
  (2026, 'sparsaison_1', '2026-01-01', '2026-03-31', 1),
  (2026, 'vorsaison', '2026-04-01', '2026-06-14', 2),
  (2026, 'hauptsaison', '2026-06-15', '2026-08-31', 3),
  (2026, 'nachsaison', '2026-09-01', '2026-10-31', 4),
  (2026, 'sparsaison_2', '2026-11-01', '2026-12-31', 5)
on conflict (year, season_key) do nothing;

-- Rate-Zeilen für 2026 × alle Mietklassen × alle Saisons (Preis leer)
insert into public.rental_season_rates (year, category, season_key, daily_rate)
select
  2026 as year,
  c.category,
  s.season_key,
  null::numeric as daily_rate
from (
  values
    ('V1'), ('A1'), ('A2'), ('T1'), ('T2'), ('T3'),
    ('I1'), ('C1'), ('C2'), ('C3'), ('offen')
) as c(category)
cross join (
  values
    ('sparsaison_1'),
    ('vorsaison'),
    ('hauptsaison'),
    ('nachsaison'),
    ('sparsaison_2')
) as s(season_key)
on conflict (year, category, season_key) do nothing;
