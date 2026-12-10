-- Telefon bei öffentlicher Camper-Anfrage (Pflichtfeld im Checkout).
alter table public.bookings
  add column if not exists customer_phone text;

comment on column public.bookings.customer_phone is
  'Kontakttelefon (Pflicht bei öffentlicher Anfrage)';
