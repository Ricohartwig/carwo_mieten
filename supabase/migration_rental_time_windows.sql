-- Übergabe-/Rückgabe-Fenster und Defaults (CarWo: Abholung 15–18, Rückgabe 10–11)
insert into public.rental_settings (key, value)
values
  ('pickup_window_start', '15:00'),
  ('pickup_window_end', '18:00'),
  ('return_window_start', '10:00'),
  ('return_window_end', '11:00'),
  ('default_pickup_time', '15:00'),
  ('default_return_time', '11:00')
on conflict (key) do update
set
  value = case
    when public.rental_settings.key in (
      'pickup_window_start',
      'pickup_window_end',
      'return_window_start',
      'return_window_end'
    ) then excluded.value
    else public.rental_settings.value
  end,
  updated_at = now();
