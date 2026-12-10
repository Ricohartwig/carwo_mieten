-- Editierbare Zahlungserinnerungs-Vorlage (Katalog → Einstellungen)
insert into public.rental_settings (key, value)
values
  (
    'payment_reminder_subject',
    'Zahlungserinnerung · {kind} · {booking_number}'
  ),
  (
    'payment_reminder_body',
    'Hallo {name}, bitte denk an die offene {kind} von {amount}, fällig am {due_date} (Buchung {booking_number}). Viele Grüße, CarWo'
  )
on conflict (key) do update
set value = case
  when public.rental_settings.value is null
    or btrim(public.rental_settings.value) = ''
  then excluded.value
  else public.rental_settings.value
end;
