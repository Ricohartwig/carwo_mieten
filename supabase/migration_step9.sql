-- Prompt 9: Zeitgesteuerte Reise-Impulse (Admin-Regeln, Web Push & E-Mail)
-- Additive Migration – bestehende Daten bleiben erhalten.

-- ---------------------------------------------------------------------------
-- bookings: optionale Mieter-E-Mail für Impulse
-- ---------------------------------------------------------------------------
alter table public.bookings
  add column if not exists customer_email text;

-- ---------------------------------------------------------------------------
-- journey_impulses (globale Admin-Regeln)
-- ---------------------------------------------------------------------------
create table if not exists public.journey_impulses (
  id uuid primary key default gen_random_uuid(),
  trigger_key text not null unique,
  label text not null,
  is_active boolean not null default true,
  send_hour int not null default 16
    check (send_hour >= 0 and send_hour <= 23),
  send_push boolean not null default true,
  send_email boolean not null default true,
  title text not null,
  message text not null,
  target_path text not null default '/dashboard',
  updated_at timestamptz not null default now()
);

insert into public.journey_impulses (
  trigger_key,
  label,
  is_active,
  send_hour,
  send_push,
  send_email,
  title,
  message,
  target_path
)
values
  (
    'day_1_afternoon',
    'Tag 1 nachmittags',
    true,
    16,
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
    true,
    true,
    'Morgen geht es zurück nach Dresden',
    'Hallo {name}, morgen steht die Rückgabe an. Hier findest du deine praktische Rückgabe-Checkliste & Tank-/Entsorgungs-Tipps.',
    '/dashboard?tab=service'
  )
on conflict (trigger_key) do nothing;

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

create index if not exists push_subscriptions_booking_id_idx
  on public.push_subscriptions (booking_id);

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

create index if not exists impulse_logs_sent_at_idx
  on public.impulse_logs (sent_at desc);

-- Analog zur bestehenden Public-Schema-Policy: sonst permission denied in Production
grant select, insert, update, delete on table public.journey_impulses to anon;
grant select, insert, update, delete on table public.journey_impulses to authenticated;
grant select, insert, update, delete on table public.journey_impulses to service_role;

grant select, insert, update, delete on table public.push_subscriptions to anon;
grant select, insert, update, delete on table public.push_subscriptions to authenticated;
grant select, insert, update, delete on table public.push_subscriptions to service_role;

grant select, insert, update, delete on table public.impulse_logs to anon;
grant select, insert, update, delete on table public.impulse_logs to authenticated;
grant select, insert, update, delete on table public.impulse_logs to service_role;
