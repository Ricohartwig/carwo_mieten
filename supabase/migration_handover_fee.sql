-- Fixe Übergabepauschale je Buchung (öffentlich + Admin-Einstellung)
insert into public.rental_settings (key, value)
values ('handover_fee_eur', '160')
on conflict (key) do update
set value = case
  when public.rental_settings.value is null
    or btrim(public.rental_settings.value) = ''
  then excluded.value
  else public.rental_settings.value
end;
