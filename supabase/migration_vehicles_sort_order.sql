-- Admin-Fuhrpark: manuelle Reihenfolge ohne Dev-Hilfe
alter table public.vehicles
  add column if not exists sort_order int not null default 0;

with ordered as (
  select
    id,
    (row_number() over (
      order by
        nullif(internal_number, '') nulls last,
        name asc,
        created_at asc
    ) - 1) * 10 as next_sort
  from public.vehicles
)
update public.vehicles v
set sort_order = ordered.next_sort
from ordered
where v.id = ordered.id
  and v.sort_order = 0;

create index if not exists vehicles_sort_order_idx
  on public.vehicles (sort_order asc, name asc);
