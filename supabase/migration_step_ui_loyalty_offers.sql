-- UI Redesign: Wiederholungstäter-Bonus / Treue-Angebote vor Rückgabe
-- Additive Migration – bestehende Daten bleiben erhalten.

create table if not exists public.loyalty_offers (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  title text not null,
  message text not null,
  bonus_description text not null,
  hours_before_return int not null default 48
    check (hours_before_return >= 1 and hours_before_return <= 720),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists loyalty_offers_active_idx
  on public.loyalty_offers (is_active, hours_before_return);

-- Optional: Mieter kann Angebot ablehnen (nicht erneut anzeigen)
create table if not exists public.loyalty_offer_dismissals (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  offer_id uuid not null references public.loyalty_offers (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (booking_id, offer_id)
);

create index if not exists loyalty_offer_dismissals_booking_idx
  on public.loyalty_offer_dismissals (booking_id);

grant select, insert, update, delete on table public.loyalty_offers to anon;
grant select, insert, update, delete on table public.loyalty_offers to authenticated;
grant select, insert, update, delete on table public.loyalty_offers to service_role;

grant select, insert, update, delete on table public.loyalty_offer_dismissals to anon;
grant select, insert, update, delete on table public.loyalty_offer_dismissals to authenticated;
grant select, insert, update, delete on table public.loyalty_offer_dismissals to service_role;

insert into public.loyalty_offers (
  id, label, title, message, bonus_description, hours_before_return, is_active, sort_order
) values (
  '44444444-4444-4444-4444-444444444401',
  'Wiederholungstäter vor Rückgabe',
  'Danke für deine Treue – 10 % auf die nächste Saison',
  'In den letzten Stunden vor der Rückgabe: Sichere dir jetzt deinen Frühbucher-Vorteil für die nächste CarWo-Saison.',
  '10 % Frühbucher-Rabatt oder Gratis-Campingmöbel – wir melden uns mit den Details.',
  48,
  true,
  10
)
on conflict (id) do nothing;
