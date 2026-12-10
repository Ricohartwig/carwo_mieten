-- CarWo-Standardextras für Mietsystem (idempotent nach Name)
insert into public.rental_extras (name, description, price, pricing_type, is_active, sort_order)
select v.name, v.description, v.price, v.pricing_type, true, v.sort_order
from (values
  ('Tisch und Stühle', 'Für die gesamte Buchung', 80.00::numeric, 'per_booking', 10),
  ('Extra Gasflasche', null::text, 49.00::numeric, 'once', 20),
  ('Innenreinigung', null::text, 160.00::numeric, 'once', 30),
  ('Kochset', null::text, 40.00::numeric, 'once', 40),
  ('500 Extra Kilometer', null::text, 200.00::numeric, 'once', 50),
  ('1000 Extra Kilometer', null::text, 360.00::numeric, 'once', 60)
) as v(name, description, price, pricing_type, sort_order)
where not exists (
  select 1 from public.rental_extras e where e.name = v.name
);
