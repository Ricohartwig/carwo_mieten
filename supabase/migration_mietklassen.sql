-- Mietklassen-Taxonomie: Codes statt deutscher Bauform-Namen
-- Mapping Alt → Neu:
--   Wohnwagen → C1
--   Teilintegrierter → T1
--   Kastenwagen → V1
--   Vollintegrierter → I1
--   Alkoven → A1
-- Offizielle Codes: V1, A1, A2, T1, T2, T3, I1, C1, C2, C3

alter table public.vehicles
  drop constraint if exists vehicles_category_check;

update public.vehicles
set category = case category
  when 'Wohnwagen' then 'C1'
  when 'Teilintegrierter' then 'T1'
  when 'Kastenwagen' then 'V1'
  when 'Vollintegrierter' then 'I1'
  when 'Alkoven' then 'A1'
  else category
end
where category in (
  'Wohnwagen',
  'Teilintegrierter',
  'Kastenwagen',
  'Vollintegrierter',
  'Alkoven'
);

update public.videos
set target_categories = coalesce((
  select array_agg(
    case c
      when 'Wohnwagen' then 'C1'
      when 'Teilintegrierter' then 'T1'
      when 'Kastenwagen' then 'V1'
      when 'Vollintegrierter' then 'I1'
      when 'Alkoven' then 'A1'
      else c
    end
    order by ordinality
  )
  from unnest(target_categories) with ordinality as t(c, ordinality)
), '{}'::text[])
where target_categories && array[
  'Wohnwagen',
  'Teilintegrierter',
  'Kastenwagen',
  'Vollintegrierter',
  'Alkoven'
]::text[];

alter table public.vehicles
  add constraint vehicles_category_check
  check (category in ('V1', 'A1', 'A2', 'T1', 'T2', 'T3', 'I1', 'C1', 'C2', 'C3'));
