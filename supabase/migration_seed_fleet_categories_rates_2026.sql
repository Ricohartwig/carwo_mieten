-- Fleet: Mietklassen zuordnen, fehlende Bilder ergänzen, 2026-Preise setzen.
-- Ursache leerer /buchen-Verfügbarkeit: fast alle Fahrzeuge waren "offen",
-- Tagessätze und Saisonpreise null.

-- ---------------------------------------------------------------------------
-- 1) Kategorien (Challenger-Taxonomie + sinnvolle Restflotte)
-- ---------------------------------------------------------------------------

-- V1 Kastenwagen / Camper Van
update public.vehicles set category = 'V1', sort_order = 10
where id = '668e6cae-c86e-4eb5-aadd-5c7f407c5364'; -- Challenger Van V114
update public.vehicles set category = 'V1', sort_order = 11
where id = '25a5626d-79fa-4d05-bec2-d9c34949239b'; -- Challenger Van V210
update public.vehicles set category = 'V1', sort_order = 12
where id = '60469e56-3265-4e8d-aec2-2fd24551ab55'; -- Challenger Van V217
update public.vehicles set category = 'V1', sort_order = 13
where id = '8fb44433-2779-418c-94b9-cc81499ca88c';
update public.vehicles set category = 'V1', sort_order = 14
where id = '1e96e3cd-0861-4d5d-bdf0-be8ccb63d1e2';
update public.vehicles set category = 'V1', sort_order = 15
where id = 'd5d7f30e-f60c-453d-b147-5d2ad019f657'; -- Challenger X150 Exclusive
update public.vehicles set category = 'V1', sort_order = 20
where id = '9e73322d-c78b-42bc-a956-f0d524d49a5b'; -- Randger R560
update public.vehicles set category = 'V1', sort_order = 21
where id = '11111111-1111-1111-1111-111111111102'; -- Randger R602
update public.vehicles set category = 'V1', sort_order = 22
where id = '6cee7d06-def9-4607-9d33-0ab9e0754ffe'; -- Randger R640

-- A1 Alkoven
update public.vehicles set category = 'A1', sort_order = 10
where id = '32e0804c-a516-4c71-aa7e-7909f8a5bbac'; -- Challenger C387

-- A2 Alkoven groß
update public.vehicles set category = 'A2', sort_order = 10
where id = '906d6e1a-0907-4de3-b0c8-584697d44094'; -- Challenger C387 Start Edition

-- T1 Teilintegriert kompakt
update public.vehicles set category = 'T1', sort_order = 10
where id = '15344dd1-0bb0-4a7b-9868-b39d8b2d4089'; -- Challenger S194 Break
update public.vehicles set category = 'T1', sort_order = 11
where id = '55822fda-97b6-487a-aa4e-6840ae76a458'; -- Challenger S194 Graphite
update public.vehicles set category = 'T1', sort_order = 12
where id = '9cba383f-c9fc-4373-a77d-47915b63d57c'; -- Challenger S217
update public.vehicles set category = 'T1', sort_order = 13
where id = '509f4ad3-c9ad-44e0-b2c4-b2d2ebcaa31e';
update public.vehicles set category = 'T1', sort_order = 14
where id = 'e326a944-3e97-4ff8-9757-02b74ab3928c'; -- Challenger 240 Break
update public.vehicles set category = 'T1', sort_order = 15
where id = '2b594417-130a-491e-a993-213fe5146282'; -- Challenger 250 Graphite
update public.vehicles set category = 'T1', sort_order = 16
where id = 'e966b073-6c74-4eaa-8af5-cfb3df1f10c4'; -- Challenger 250 Graphite Edition
update public.vehicles set category = 'T1', sort_order = 17
where id = '1fb4c701-f5ff-40f1-bab6-2f52040808ad';

-- T2 Teilintegriert mittel
update public.vehicles set category = 'T2', sort_order = 10
where id = '61f815f3-55bd-46ac-8073-4a23cf44b753'; -- Challenger 260 Graphite
update public.vehicles set category = 'T2', sort_order = 11
where id = '11111111-1111-1111-1111-111111111101'; -- Challenger 260 Graphite Edition
update public.vehicles set category = 'T2', sort_order = 12
where id = '6723d8fe-8e4a-4eb3-b719-574349b6dbe3'; -- Challenger S294
update public.vehicles set category = 'T2', sort_order = 13
where id = '4cc0ae41-8d97-49e2-997a-4b1dde722695'; -- Challenger 287 Graphite

-- T3 Teilintegriert groß
update public.vehicles set category = 'T3', sort_order = 10
where id = '51dfe09a-a511-475f-9355-0359c45e9fcc'; -- Challenger 317 Graphite
update public.vehicles set category = 'T3', sort_order = 11
where id = 'f71e8b5d-a07a-4fa3-a317-5f6b73a23a8c'; -- Challenger 318 Graphite
update public.vehicles set category = 'T3', sort_order = 12
where id = '95188230-a3e7-41ea-98b4-67ee55741134'; -- Challenger 337 Break
update public.vehicles set category = 'T3', sort_order = 13
where id = 'ef190d1b-bf56-4785-8e70-e5c70535d90c'; -- Challenger 337 Graphite
update public.vehicles set category = 'T3', sort_order = 14
where id = 'd3657d6e-9b49-4ec2-af5a-9fbda35a50e1'; -- Challenger 380 Break
update public.vehicles set category = 'T3', sort_order = 15
where id = '9ff6e127-98e4-4878-8593-6e0d087768d5'; -- Challenger 384 Etape
update public.vehicles set category = 'T3', sort_order = 20
where id = '16d497d1-da28-45c0-aa08-dd044bc9362f'; -- Pilote P 696 U
update public.vehicles set category = 'T3', sort_order = 21
where id = '69a756d2-23fc-4f70-8b5f-a5b9d8858006'; -- Pilote P 746 FGJ
update public.vehicles set category = 'T3', sort_order = 22
where id = 'ffc28dc2-8077-4b1c-8583-1043cfb29dea'; -- Pilote P746GJ
update public.vehicles set category = 'T3', sort_order = 23
where id = '03682346-6b03-44a7-ba21-63c622dc911f'; -- Mooveo TEI-72EBHF
update public.vehicles set category = 'T3', sort_order = 24
where id = '6efa621f-f255-41e2-8b27-d37e0353aa5f'; -- Mooveo TEI-F70EB(H)

-- I1 Vollintegriert
update public.vehicles set category = 'I1', sort_order = 10
where id = '9c4e5252-0327-4f5f-94ff-062b1a006028'; -- Challenger X260 Open Edition
update public.vehicles set category = 'I1', sort_order = 11
where id = '0a0c6170-7216-43f6-b179-fc9a2f72f04a'; -- Pilote G740FGJ Evidence

-- C1–C3 Wohnwagen / Anhänger
update public.vehicles set category = 'C1', sort_order = 10
where id = '11111111-1111-1111-1111-111111111103'; -- Caravelair Alba 426
update public.vehicles set category = 'C2', sort_order = 10
where id = '34f66d7f-deda-4fe2-b9e4-b5b42be821fe'; -- Campwerk Economy Onroad

insert into public.vehicles (
  id,
  name,
  internal_number,
  license_plate,
  category,
  description,
  length_cm,
  width_cm,
  height_cm,
  max_weight_kg,
  payload_kg,
  sleeping_places,
  seats_with_belt,
  fresh_water_l,
  waste_water_l,
  heating_type,
  required_license,
  equipment_highlights,
  main_image_url,
  is_for_sale,
  sale_price,
  sort_order
) values (
  '11111111-1111-1111-1111-111111111104',
  'Caravelair Antares 455',
  'CW-23',
  'DD-CW 455',
  'C3',
  'Familien-Wohnwagen mit Querbetten und großzügigem Stauraum – Platzhalter für Mietklasse C3.',
  680,
  230,
  265,
  1500,
  320,
  5,
  0,
  120,
  100,
  'Gasheizung Truma',
  'Führerschein Klasse B + Zugfahrzeug',
  array['Markise', 'Mover', 'Fahrradträger'],
  '/vehicles/308145-campwerk-campwerk-economy-onroad-zeltanhaenger-inkl-80b038b2/photo-01.jpg',
  true,
  24900,
  10
)
on conflict (id) do update set
  category = excluded.category,
  sort_order = excluded.sort_order,
  main_image_url = coalesce(vehicles.main_image_url, excluded.main_image_url);

-- ---------------------------------------------------------------------------
-- 2) Fehlende main_image_url aus Geschwister-Fahrzeugen (Challenger)
-- ---------------------------------------------------------------------------
update public.vehicles
set main_image_url = '/vehicles/161947-challenger-s194-break-automatik-rfk-markise-fahrr-3a163e86/photo-01.jpg'
where id = '55822fda-97b6-487a-aa4e-6840ae76a458'
  and main_image_url is null;

update public.vehicles
set main_image_url = '/vehicles/224261-challenger-250-graphite-4-1t-165ps-autom-drive-a-51503ad7/photo-01.jpg'
where id in (
  'e966b073-6c74-4eaa-8af5-cfb3df1f10c4',
  '1fb4c701-f5ff-40f1-bab6-2f52040808ad'
)
  and main_image_url is null;

update public.vehicles
set main_image_url = '/vehicles/224288-challenger-317-graphite-edition-2026-58499ee3/photo-01.jpg'
where id = 'f71e8b5d-a07a-4fa3-a317-5f6b73a23a8c'
  and main_image_url is null;

update public.vehicles
set main_image_url = '/vehicles/165551-challenger-337-break-edition-2025-d549eb45/photo-01.jpg'
where id = 'ef190d1b-bf56-4785-8e70-e5c70535d90c'
  and main_image_url is null;

-- Caravelair C1: vorerst Campwerk-Foto als Kategorie-Platzhalter (kein Challenger-Wohnwagen)
update public.vehicles
set main_image_url = '/vehicles/308145-campwerk-campwerk-economy-onroad-zeltanhaenger-inkl-80b038b2/photo-01.jpg'
where id = '11111111-1111-1111-1111-111111111103'
  and main_image_url is null;

-- ---------------------------------------------------------------------------
-- 3) Flat-Tagessätze (Fallback ohne Saisonfenster)
-- ---------------------------------------------------------------------------
update public.rental_category_rates set daily_rate = 109 where category = 'V1';
update public.rental_category_rates set daily_rate = 129 where category = 'A1';
update public.rental_category_rates set daily_rate = 149 where category = 'A2';
update public.rental_category_rates set daily_rate = 119 where category = 'T1';
update public.rental_category_rates set daily_rate = 139 where category = 'T2';
update public.rental_category_rates set daily_rate = 159 where category = 'T3';
update public.rental_category_rates set daily_rate = 179 where category = 'I1';
update public.rental_category_rates set daily_rate = 69 where category = 'C1';
update public.rental_category_rates set daily_rate = 79 where category = 'C2';
update public.rental_category_rates set daily_rate = 89 where category = 'C3';

-- ---------------------------------------------------------------------------
-- 4) Saisonpreise 2026 (erfunden, realistische Staffelung)
-- ---------------------------------------------------------------------------
update public.rental_season_rates set daily_rate = v.rate
from (values
  ('V1', 'sparsaison_1', 89),
  ('V1', 'vorsaison', 109),
  ('V1', 'hauptsaison', 139),
  ('V1', 'nachsaison', 119),
  ('V1', 'sparsaison_2', 89),
  ('A1', 'sparsaison_1', 99),
  ('A1', 'vorsaison', 129),
  ('A1', 'hauptsaison', 159),
  ('A1', 'nachsaison', 139),
  ('A1', 'sparsaison_2', 99),
  ('A2', 'sparsaison_1', 119),
  ('A2', 'vorsaison', 149),
  ('A2', 'hauptsaison', 179),
  ('A2', 'nachsaison', 159),
  ('A2', 'sparsaison_2', 119),
  ('T1', 'sparsaison_1', 99),
  ('T1', 'vorsaison', 119),
  ('T1', 'hauptsaison', 149),
  ('T1', 'nachsaison', 129),
  ('T1', 'sparsaison_2', 99),
  ('T2', 'sparsaison_1', 119),
  ('T2', 'vorsaison', 139),
  ('T2', 'hauptsaison', 169),
  ('T2', 'nachsaison', 149),
  ('T2', 'sparsaison_2', 119),
  ('T3', 'sparsaison_1', 139),
  ('T3', 'vorsaison', 159),
  ('T3', 'hauptsaison', 189),
  ('T3', 'nachsaison', 169),
  ('T3', 'sparsaison_2', 139),
  ('I1', 'sparsaison_1', 149),
  ('I1', 'vorsaison', 179),
  ('I1', 'hauptsaison', 219),
  ('I1', 'nachsaison', 189),
  ('I1', 'sparsaison_2', 149),
  ('C1', 'sparsaison_1', 49),
  ('C1', 'vorsaison', 69),
  ('C1', 'hauptsaison', 89),
  ('C1', 'nachsaison', 79),
  ('C1', 'sparsaison_2', 49),
  ('C2', 'sparsaison_1', 59),
  ('C2', 'vorsaison', 79),
  ('C2', 'hauptsaison', 99),
  ('C2', 'nachsaison', 89),
  ('C2', 'sparsaison_2', 59),
  ('C3', 'sparsaison_1', 69),
  ('C3', 'vorsaison', 89),
  ('C3', 'hauptsaison', 109),
  ('C3', 'nachsaison', 99),
  ('C3', 'sparsaison_2', 69)
) as v(category, season_key, rate)
where rental_season_rates.year = 2026
  and rental_season_rates.category = v.category
  and rental_season_rates.season_key = v.season_key;
