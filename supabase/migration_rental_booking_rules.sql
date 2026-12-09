-- Min.-Miettage & Buchungsvorlauf (CarWo: mind. 5 Miettage; darunter nur Anfrage)
insert into public.rental_settings (key, value)
values
  ('min_rental_days', '5'),
  ('booking_lead_days', '0'),
  ('short_rental_contact_email', 'miet@carwo.de')
on conflict (key) do update
set
  value = case
    when public.rental_settings.value is null
      or btrim(public.rental_settings.value) = ''
      then excluded.value
    else public.rental_settings.value
  end,
  updated_at = now();
