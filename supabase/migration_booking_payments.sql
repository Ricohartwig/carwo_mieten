-- Buchungs-Zahlungsstatus + Unterschriftsdatum für Zahlungsziele
alter table public.bookings
  add column if not exists signed_at date,
  add column if not exists down_payment_paid_at timestamptz,
  add column if not exists balance_paid_at timestamptz,
  add column if not exists deposit_paid_at timestamptz;

create index if not exists bookings_signed_at_idx on public.bookings (signed_at);
create index if not exists bookings_down_payment_paid_at_idx
  on public.bookings (down_payment_paid_at);
create index if not exists bookings_balance_paid_at_idx
  on public.bookings (balance_paid_at);
create index if not exists bookings_deposit_paid_at_idx
  on public.bookings (deposit_paid_at);

-- Zahlungsziele / Beträge (editierbar in Admin-Einstellungen)
insert into public.rental_settings (key, value)
values
  ('deposit_eur', '2000'),
  ('down_payment_eur', '300'),
  ('down_payment_due_days_after_signature', '2'),
  ('balance_due_days_before_start', '30')
on conflict (key) do update
set
  value = case
    when public.rental_settings.key = 'deposit_eur'
      and (public.rental_settings.value is null or btrim(public.rental_settings.value) = '')
      then excluded.value
    when public.rental_settings.key in (
      'down_payment_eur',
      'down_payment_due_days_after_signature',
      'balance_due_days_before_start'
    )
      and (public.rental_settings.value is null or btrim(public.rental_settings.value) = '')
      then excluded.value
    else public.rental_settings.value
  end,
  updated_at = now();
