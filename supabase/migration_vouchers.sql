-- Gutscheine: manuell an Kunden ausstellen, drucken, per Mail senden
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  kind text not null default 'goodwill'
    check (kind in ('referral_reward', 'goodwill', 'marketing', 'compensation', 'other')),
  title text not null default 'CarWo Gutschein',
  message text,
  amount_eur numeric(10,2) not null check (amount_eur >= 0),
  recipient_name text not null,
  recipient_email text,
  recipient_phone text,
  customer_id uuid references public.customers (id) on delete set null,
  booking_id uuid references public.bookings (id) on delete set null,
  referral_id uuid references public.referrals (id) on delete set null,
  valid_until date,
  status text not null default 'issued'
    check (status in ('draft', 'issued', 'redeemed', 'void')),
  redeemed_at timestamptz,
  redeemed_note text,
  email_sent_at timestamptz,
  created_by_email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vouchers_code_idx on public.vouchers (code);
create index if not exists vouchers_status_idx on public.vouchers (status);
create index if not exists vouchers_recipient_email_idx on public.vouchers (recipient_email);
create index if not exists vouchers_customer_id_idx on public.vouchers (customer_id);
create index if not exists vouchers_created_at_idx on public.vouchers (created_at desc);

grant select, insert, update, delete on table public.vouchers to anon;
grant select, insert, update, delete on table public.vouchers to authenticated;
grant select, insert, update, delete on table public.vouchers to service_role;
