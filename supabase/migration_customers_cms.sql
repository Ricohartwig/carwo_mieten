-- Mieter-CMS: Stammdaten + Verknüpfung zu Buchungen

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  street text,
  house_number text,
  postal_code text,
  city text,
  country text not null default 'DE',
  company text,
  date_of_birth date,
  drivers_license_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customers_name_idx on public.customers (name);
create index if not exists customers_email_idx on public.customers (lower(email));
create index if not exists customers_phone_idx on public.customers (phone);
create index if not exists customers_city_idx on public.customers (city);

alter table public.bookings
  add column if not exists customer_id uuid references public.customers (id) on delete set null;

create index if not exists bookings_customer_id_idx on public.bookings (customer_id);

-- Bestehende Buchungen zu Mietern zusammenführen (E-Mail bevorzugt, sonst Name)
insert into public.customers (name, email, phone, notes)
select
  trim(b.customer_name) as name,
  nullif(lower(trim(b.customer_email)), '') as email,
  null as phone,
  'Automatisch aus Buchungen übernommen' as notes
from public.bookings b
where trim(coalesce(b.customer_name, '')) <> ''
  and not exists (
    select 1
    from public.customers c
    where (
      nullif(lower(trim(b.customer_email)), '') is not null
      and c.email is not null
      and lower(c.email) = lower(trim(b.customer_email))
    )
    or (
      nullif(lower(trim(b.customer_email)), '') is null
      and lower(c.name) = lower(trim(b.customer_name))
      and c.email is null
    )
  )
group by
  trim(b.customer_name),
  nullif(lower(trim(b.customer_email)), '');

update public.bookings b
set customer_id = c.id
from public.customers c
where b.customer_id is null
  and (
    (
      nullif(lower(trim(b.customer_email)), '') is not null
      and c.email is not null
      and lower(c.email) = lower(trim(b.customer_email))
    )
    or (
      nullif(lower(trim(b.customer_email)), '') is null
      and lower(c.name) = lower(trim(b.customer_name))
      and c.email is null
    )
  );
