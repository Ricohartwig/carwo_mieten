-- CarWo Mieter-App – Schema + Seeds
-- Im Supabase SQL-Editor ausführen (einmalig / bei Reset).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- vehicles
-- ---------------------------------------------------------------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  internal_number text,
  license_plate text,
  category text not null
    check (category in ('V1', 'A1', 'A2', 'T1', 'T2', 'T3', 'I1', 'C1', 'C2', 'C3', 'offen')),
  description text,
  length_cm int,
  width_cm int,
  height_cm int,
  max_weight_kg int,
  payload_kg int,
  sleeping_places int,
  seats_with_belt int,
  fresh_water_l int,
  waste_water_l int,
  heating_type text,
  transmission text,
  required_license text,
  equipment_highlights text[] default '{}',
  main_image_url text,
  floorplan_urls text[] default '{}',
  is_for_sale boolean not null default true,
  sale_price numeric(10, 2),
  sale_note text,
  cashback_percentage int not null default 50,
  max_cashback_amount numeric(10, 2),
  fuel_type text,
  fuel_cap_side text check (fuel_cap_side is null or fuel_cap_side in ('links', 'rechts')),
  tire_pressure_front_bar numeric(4, 2),
  tire_pressure_rear_bar numeric(4, 2),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- videos
-- ---------------------------------------------------------------------------
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  topic text not null,
  youtube_url text not null,
  youtube_id text not null,
  scope_type text not null default 'global'
    check (scope_type in ('global', 'category', 'vehicle')),
  target_categories text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- video_vehicles (Junction)
-- ---------------------------------------------------------------------------
create table if not exists public.video_vehicles (
  video_id uuid not null references public.videos (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  primary key (video_id, vehicle_id)
);

-- ---------------------------------------------------------------------------
-- customers (Mieter-CMS)
-- ---------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  street text,
  house_number text,
  postal_code text,
  city text,
  country text not null default 'DE',
  company text,
  date_of_birth date,
  drivers_license_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- bookings
-- ---------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text not null unique,
  customer_id uuid references public.customers (id) on delete set null,
  customer_name text not null,
  customer_email text,
  customer_phone text,
  vehicle_id uuid not null references public.vehicles (id) on delete restrict,
  start_date date not null,
  end_date date not null,
  start_time time,
  end_time time,
  access_code text not null,
  -- Nur Admin/Mitarbeiter; nie an Mieter ausliefern
  admin_notes text,
  rental_price numeric(10, 2),
  source text not null default 'admin'
    check (source in ('admin', 'public', 'embed')),
  booking_status text not null default 'confirmed'
    check (booking_status in ('confirmed', 'anfrage', 'storniert')),
  signed_at date,
  down_payment_paid_at timestamptz,
  balance_paid_at timestamptz,
  deposit_paid_at timestamptz,
  returned_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- rental_extras / rates / settings / booking_extras (Mietsystem 0.9.0)
-- ---------------------------------------------------------------------------
create table if not exists public.rental_extras (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10, 2) not null default 0 check (price >= 0),
  pricing_type text not null default 'once'
    check (pricing_type in ('once', 'per_day', 'per_booking')),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rental_category_rates (
  category text primary key
    check (
      category in (
        'V1', 'A1', 'A2', 'T1', 'T2', 'T3', 'I1', 'C1', 'C2', 'C3', 'offen'
      )
    ),
  daily_rate numeric(10, 2) check (daily_rate is null or daily_rate >= 0),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.rental_settings {
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.booking_extras (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  extra_id uuid not null references public.rental_extras (id) on delete restrict,
  quantity int not null default 1 check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  created_at timestamptz not null default now(),
  unique (booking_id, extra_id)
);

-- ---------------------------------------------------------------------------
-- inquiries (Kauf- & Verlängerungsanfragen)
-- ---------------------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  inquiry_type text not null check (inquiry_type in ('purchase', 'extension')),
  desired_end_date date,
  customer_phone text,
  customer_email text,
  message text,
  calculated_cashback numeric(10, 2),
  callback_preferred_time text,
  status text not null default 'neu'
    check (status in ('neu', 'in_bearbeitung', 'erledigt')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- referrals (Freunde-werben-Freunde)
-- ---------------------------------------------------------------------------
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  referrer_name text not null,
  referral_code text not null unique,
  friend_discount_eur int not null default 50,
  referrer_reward_text text not null default '50 € Gutschein für Ihre nächste Miete bei CarWo Dresden',
  times_redeemed int not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- journey_impulses (globale Admin-Regeln für Reise-Impulse)
-- ---------------------------------------------------------------------------
create table if not exists public.journey_impulses (
  id uuid primary key default gen_random_uuid(),
  trigger_key text not null unique,
  label text not null,
  is_active boolean not null default true,
  send_hour int not null default 16
    check (send_hour >= 0 and send_hour <= 23),
  timing_type text not null default 'departure_day'
    check (
      timing_type in (
        'departure_day',
        'days_after_start',
        'halfway',
        'days_before_return',
        'day_before_return'
      )
    ),
  timing_offset_days int not null default 0
    check (timing_offset_days >= 0 and timing_offset_days <= 365),
  send_push boolean not null default true,
  send_email boolean not null default true,
  title text not null,
  message text not null,
  target_path text not null default '/dashboard',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- push_subscriptions
-- ---------------------------------------------------------------------------
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- impulse_logs (Verhindert doppelten Versand)
-- ---------------------------------------------------------------------------
create table if not exists public.impulse_logs (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  trigger_key text not null,
  push_sent boolean not null default false,
  email_sent boolean not null default false,
  sent_at timestamptz not null default now(),
  unique (booking_id, trigger_key)
);

-- ---------------------------------------------------------------------------
-- reviews_feedback (1-Klick Google-Bewertungs-Filter)
-- ---------------------------------------------------------------------------
create table if not exists public.reviews_feedback (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  rating int not null check (rating >= 1 and rating <= 5),
  redirected_to_google boolean not null default false,
  feedback_text text,
  contact_requested boolean not null default false,
  status text not null default 'neu' check (status in ('neu', 'bearbeitet')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indizes
-- ---------------------------------------------------------------------------
create index if not exists vehicles_sort_order_idx on public.vehicles (sort_order asc, name asc);
create index if not exists bookings_booking_number_idx on public.bookings (booking_number);
create index if not exists bookings_start_date_idx on public.bookings (start_date);
create index if not exists bookings_returned_at_idx on public.bookings (returned_at);
create index if not exists bookings_source_idx on public.bookings (source);
create index if not exists bookings_booking_status_idx on public.bookings (booking_status);
create index if not exists bookings_vehicle_dates_idx
  on public.bookings (vehicle_id, start_date, end_date);
create index if not exists rental_extras_sort_idx
  on public.rental_extras (sort_order asc, name asc);
create index if not exists booking_extras_booking_idx
  on public.booking_extras (booking_id);

insert into public.rental_category_rates (category, daily_rate)
values
  ('V1', 109), ('A1', 129), ('A2', 149), ('T1', 119), ('T2', 139), ('T3', 159),
  ('I1', 179), ('C1', 69), ('C2', 79), ('C3', 89), ('offen', null)
on conflict (category) do nothing;

insert into public.rental_season_windows
  (year, season_key, start_date, end_date, sort_order)
values
  (2026, 'sparsaison_1', '2026-01-01', '2026-03-31', 1),
  (2026, 'vorsaison', '2026-04-01', '2026-06-14', 2),
  (2026, 'hauptsaison', '2026-06-15', '2026-08-31', 3),
  (2026, 'nachsaison', '2026-09-01', '2026-10-31', 4),
  (2026, 'sparsaison_2', '2026-11-01', '2026-12-31', 5)
on conflict (year, season_key) do nothing;

insert into public.rental_season_rates (year, category, season_key, daily_rate)
select
  2026 as year,
  r.category,
  r.season_key,
  r.daily_rate
from (
  values
    ('V1', 'sparsaison_1', 89::numeric), ('V1', 'vorsaison', 109), ('V1', 'hauptsaison', 139), ('V1', 'nachsaison', 119), ('V1', 'sparsaison_2', 89),
    ('A1', 'sparsaison_1', 99), ('A1', 'vorsaison', 129), ('A1', 'hauptsaison', 159), ('A1', 'nachsaison', 139), ('A1', 'sparsaison_2', 99),
    ('A2', 'sparsaison_1', 119), ('A2', 'vorsaison', 149), ('A2', 'hauptsaison', 179), ('A2', 'nachsaison', 159), ('A2', 'sparsaison_2', 119),
    ('T1', 'sparsaison_1', 99), ('T1', 'vorsaison', 119), ('T1', 'hauptsaison', 149), ('T1', 'nachsaison', 129), ('T1', 'sparsaison_2', 99),
    ('T2', 'sparsaison_1', 119), ('T2', 'vorsaison', 139), ('T2', 'hauptsaison', 169), ('T2', 'nachsaison', 149), ('T2', 'sparsaison_2', 119),
    ('T3', 'sparsaison_1', 139), ('T3', 'vorsaison', 159), ('T3', 'hauptsaison', 189), ('T3', 'nachsaison', 169), ('T3', 'sparsaison_2', 139),
    ('I1', 'sparsaison_1', 149), ('I1', 'vorsaison', 179), ('I1', 'hauptsaison', 219), ('I1', 'nachsaison', 189), ('I1', 'sparsaison_2', 149),
    ('C1', 'sparsaison_1', 49), ('C1', 'vorsaison', 69), ('C1', 'hauptsaison', 89), ('C1', 'nachsaison', 79), ('C1', 'sparsaison_2', 49),
    ('C2', 'sparsaison_1', 59), ('C2', 'vorsaison', 79), ('C2', 'hauptsaison', 99), ('C2', 'nachsaison', 89), ('C2', 'sparsaison_2', 59),
    ('C3', 'sparsaison_1', 69), ('C3', 'vorsaison', 89), ('C3', 'hauptsaison', 109), ('C3', 'nachsaison', 99), ('C3', 'sparsaison_2', 69),
    ('offen', 'sparsaison_1', null), ('offen', 'vorsaison', null), ('offen', 'hauptsaison', null), ('offen', 'nachsaison', null), ('offen', 'sparsaison_2', null)
) as r(category, season_key, daily_rate)
on conflict (year, category, season_key) do nothing;

insert into public.rental_settings (key, value)
values
  ('station_name', 'CarWo'),
  ('default_pickup_time', '15:00'),
  ('default_return_time', '11:00'),
  ('pickup_window_start', '15:00'),
  ('pickup_window_end', '18:00'),
  ('return_window_start', '10:00'),
  ('return_window_end', '11:00'),
  ('deposit_eur', '2000'),
  ('handover_fee_eur', '160'),
  ('down_payment_eur', '300'),
  ('down_payment_due_days_after_signature', '2'),
  ('balance_due_days_before_start', '30'),
  ('min_rental_days', '5'),
  ('booking_lead_days', '0'),
  ('short_rental_contact_email', 'miet@carwo.de'),
  ('contact_name', 'CarWo Frank Pfeiffer'),
  ('contact_email', 'service@carwo.de'),
  ('payment_note', 'Online-Zahlung folgt später; Buchung zunächst als Anfrage.'),
  (
    'payment_reminder_subject',
    'Zahlungserinnerung · {kind} · {booking_number}'
  ),
  (
    'payment_reminder_body',
    'Hallo {name}, bitte denk an die offene {kind} von {amount}, fällig am {due_date} (Buchung {booking_number}). Viele Grüße, CarWo'
  ),
  ('embed_allowed_origins', 'https://carwo.de,https://www.carwo.de')
on conflict (key) do nothing;
create index if not exists videos_scope_type_idx on public.videos (scope_type);
create index if not exists inquiries_status_idx on public.inquiries (status);
create index if not exists referrals_referral_code_idx on public.referrals (referral_code);
create index if not exists push_subscriptions_booking_id_idx on public.push_subscriptions (booking_id);
create index if not exists impulse_logs_sent_at_idx on public.impulse_logs (sent_at desc);
create index if not exists reviews_feedback_booking_id_idx on public.reviews_feedback (booking_id);
create index if not exists reviews_feedback_status_idx on public.reviews_feedback (status);

grant select, insert, update, delete on table public.referrals to anon;
grant select, insert, update, delete on table public.referrals to authenticated;
grant select, insert, update, delete on table public.referrals to service_role;

grant select, insert, update, delete on table public.journey_impulses to anon;
grant select, insert, update, delete on table public.journey_impulses to authenticated;
grant select, insert, update, delete on table public.journey_impulses to service_role;

grant select, insert, update, delete on table public.push_subscriptions to anon;
grant select, insert, update, delete on table public.push_subscriptions to authenticated;
grant select, insert, update, delete on table public.push_subscriptions to service_role;

grant select, insert, update, delete on table public.impulse_logs to anon;
grant select, insert, update, delete on table public.impulse_logs to authenticated;
grant select, insert, update, delete on table public.impulse_logs to service_role;

grant select, insert, update, delete on table public.reviews_feedback to anon;
grant select, insert, update, delete on table public.reviews_feedback to authenticated;
grant select, insert, update, delete on table public.reviews_feedback to service_role;

-- ---------------------------------------------------------------------------
-- Storage-Bucket für Fahrzeugfotos & Grundrisse
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'carwo-assets',
  'carwo-assets',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Öffentliche Lese-Policy für Assets (idempotent)
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Public read carwo-assets'
  ) then
    create policy "Public read carwo-assets"
      on storage.objects
      for select
      using (bucket_id = 'carwo-assets');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Authenticated write carwo-assets'
  ) then
    create policy "Authenticated write carwo-assets"
      on storage.objects
      for all
      using (bucket_id = 'carwo-assets')
      with check (bucket_id = 'carwo-assets');
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Seed-Daten (feste UUIDs für reproduzierbare Tests)
-- ---------------------------------------------------------------------------
insert into public.vehicles (
  id, name, internal_number, license_plate, category, description,
  length_cm, width_cm, height_cm, max_weight_kg, payload_kg,
  sleeping_places, seats_with_belt, fresh_water_l, waste_water_l,
  heating_type, transmission, required_license, equipment_highlights,
  main_image_url, floorplan_urls, is_for_sale, sale_price, sale_note
) values
(
  '11111111-1111-1111-1111-111111111101',
  'Challenger 260 Graphite Edition',
  'CW-01',
  'DD-CW 260',
  'T1',
  'Kompakter Teilintegrierter mit Hubbett, großer Garage und Diesel-Standheizung – ideal für Paare und kleine Familien.',
  699, 232, 289, 3500, 620,
  4, 4, 120, 100,
  'Diesel-Standheizung Truma Combi 4D',
  'Automatik',
  'Klasse B (bis 3,5t)',
  array['Markise', 'Fahrradträger', 'Rückfahrkamera', 'Solar', 'TV', 'Hubbett'],
  null,
  array[]::text[],
  true,
  64900.00,
  'Ab Oktober nach der Mietsaison verfügbar – bis zu 50 % Mietpreis-Anrechnung möglich'
),
(
  '11111111-1111-1111-1111-111111111102',
  'Randger Van R602',
  'CW-12',
  'DD-CW 602',
  'V1',
  'Wendiger Kastenwagen mit Aufstelldach und Schiebetür – perfekt für Städte und enge Campingplätze.',
  599, 205, 265, 3500, 540,
  4, 4, 90, 80,
  'Diesel-Standheizung Webasto',
  'Schaltgetriebe',
  'Klasse B (bis 3,5t)',
  array['Aufstelldach', 'Schiebetür', 'Markise', 'Solar', 'Rückfahrkamera'],
  null,
  array[]::text[],
  true,
  56900.00,
  'Beliebter Einstieg in den Vanlife-Alltag – nach Mietende käuflich.'
),
(
  '11111111-1111-1111-1111-111111111103',
  'Caravelair Alba 426',
  'CW-22',
  'DD-CW 426',
  'C1',
  'Leichter Familien-Wohnwagen mit festem Bad und großzügigem Wohnbereich.',
  626, 230, 261, 1300, 280,
  4, 0, 100, 90,
  'Gasheizung Truma S 3004',
  null,
  'Führerschein Klasse B + Zugfahrzeug',
  array['Markise', 'Mover', 'TV-Halter', 'Warmwasser'],
  null,
  array[]::text[],
  true,
  21900.00,
  'Attraktives Kaufangebot nach der Saison – Beratung vor Ort in Dresden.'
)
on conflict (id) do nothing;

insert into public.videos (
  id, title, description, topic, youtube_url, youtube_id,
  scope_type, target_categories, sort_order
) values
(
  '22222222-2222-2222-2222-222222222201',
  'Fliegengitter & Verdunklung richtig bedienen',
  'So öffnest und schließt du Fliegengitter und Verdunklungsrollos ohne Beschädigungen.',
  'Aufbau & Fenster',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'dQw4w9WgXcQ',
  'global',
  '{}',
  10
),
(
  '22222222-2222-2222-2222-222222222202',
  'Bordtoilette entleeren & Chemie',
  'Schritt für Schritt: Kassette entleeren, spülen und Chemie richtig dosieren.',
  'Wasser & Sanitär',
  'https://www.youtube.com/watch?v=jNQXAC9IVRw',
  'jNQXAC9IVRw',
  'global',
  '{}',
  20
),
(
  '22222222-2222-2222-2222-222222222203',
  'Schiebetür & Aufstelldach',
  'Bedienung der seitlichen Schiebetür und des Aufstelldachs bei Kastenwagen.',
  'Aufbau & Fenster',
  'https://www.youtube.com/watch?v=9bZkp7q19f0',
  '9bZkp7q19f0',
  'category',
  array['V1'],
  30
),
(
  '22222222-2222-2222-2222-222222222204',
  'Wassersystem Challenger 260',
  'Frischwasser, Boiler und Pumpe speziell im Challenger 260 Graphite Edition.',
  'Wasser & Sanitär',
  'https://www.youtube.com/watch?v=3JZ_D3ELwOQ',
  '3JZ_D3ELwOQ',
  'vehicle',
  '{}',
  40
)
on conflict (id) do nothing;

insert into public.video_vehicles (video_id, vehicle_id)
values (
  '22222222-2222-2222-2222-222222222204',
  '11111111-1111-1111-1111-111111111101'
)
on conflict do nothing;

insert into public.bookings (
  id, booking_number, customer_name, vehicle_id,
  start_date, end_date, access_code, admin_notes
) values (
  '33333333-3333-3333-3333-333333333301',
  'CW-2026-101',
  'Max Mustermann',
  '11111111-1111-1111-1111-111111111101',
  '2026-07-10',
  '2026-07-17',
  'CARWO6',
  'Testvermietung für die Mieter-App'
)
on conflict (booking_number) do nothing;

insert into public.journey_impulses (
  trigger_key, label, is_active, send_hour, timing_type, timing_offset_days,
  send_push, send_email, title, message, target_path
) values
(
  'day_1_afternoon',
  'Tag 1 nachmittags',
  true,
  16,
  'departure_day',
  0,
  true,
  true,
  'Gut angekommen, {name}?',
  'Hier sind die Erklärvideos für den ersten Abend am Stellplatz mit deinem {vehicle}.',
  '/dashboard?tab=videos'
),
(
  'halfway',
  'Halbzeit der Reise',
  true,
  11,
  'halfway',
  0,
  true,
  true,
  'Kurzer Zwischencheck auf deiner Reise',
  'Hallo {name}, alles bestens unterwegs? Denk bei Gelegenheit daran, Grauwasser und Toilettenkassette rechtzeitig zu leeren.',
  '/dashboard?tab=service'
),
(
  'day_before_return',
  'Vortag der Rückgabe',
  true,
  15,
  'day_before_return',
  1,
  true,
  true,
  'Morgen geht es zurück nach Dresden',
  'Hallo {name}, morgen steht die Rückgabe an. Hier findest du deine praktische Rückgabe-Checkliste & Tank-/Entsorgungs-Tipps.',
  '/dashboard?tab=service'
)
on conflict (trigger_key) do nothing;

-- ---------------------------------------------------------------------------
-- damage_reports / damage_report_messages (additive; siehe auch migration_*)
-- Vollständiges Create liegt in migration_step_ui_damage_reports.sql +
-- migration_schaden_chat.sql. Audit-Spalte:
-- ---------------------------------------------------------------------------
-- alter table public.damage_reports add column if not exists closed_by_email text;
-- (angewandt via migration_schaden_audit_log.sql)
-- invoice_confirmed_at / invoice_confirmed_by_email:
-- (angewandt via migration_damage_invoice_confirmed.sql)
-- payment_reminder_subject / payment_reminder_body:
-- (angewandt via migration_payment_reminder_template.sql)

-- ---------------------------------------------------------------------------
-- handover_protocols / handover_markers / handover_marker_photos (additive)
-- Vollständiges Create: migration_handover_protocols.sql
-- ---------------------------------------------------------------------------
