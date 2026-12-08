-- Prompt 7: Dynamischer Mietpreis-Cashback-Rechner & Verkaufs-Rückruf
-- Additive Migration – bestehende Daten bleiben erhalten.

alter table public.bookings
  add column if not exists rental_price numeric(10, 2);

alter table public.vehicles
  add column if not exists cashback_percentage int not null default 50;

alter table public.vehicles
  add column if not exists max_cashback_amount numeric(10, 2);

alter table public.inquiries
  add column if not exists calculated_cashback numeric(10, 2);

alter table public.inquiries
  add column if not exists callback_preferred_time text;
