-- Prompt 8: „Freunde werben Freunde“ Empfehlungscode-System
-- Additive Migration – bestehende Daten bleiben erhalten.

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

create index if not exists referrals_referral_code_idx
  on public.referrals (referral_code);

-- Analog zur bestehenden Public-Schema-Policy: sonst permission denied in Production
grant select, insert, update, delete on table public.referrals to anon;
grant select, insert, update, delete on table public.referrals to authenticated;
grant select, insert, update, delete on table public.referrals to service_role;
