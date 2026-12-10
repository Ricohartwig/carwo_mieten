-- Digitales Übergabe-/Rücknahmeprotokoll (additive)

create table if not exists public.handover_protocols (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  status text not null default 'draft_handover'
    check (status in (
      'draft_handover',
      'handover_signed',
      'draft_return',
      'completed'
    )),
  checklist jsonb not null default '{}'::jsonb,
  handover_at timestamptz,
  return_at timestamptz,
  handover_inspector text,
  return_inspector text,
  handover_odometer integer,
  return_odometer integer,
  handover_km_free_until integer,
  return_km_free_until integer,
  handover_fuel text,
  return_fuel text,
  handover_blue text,
  return_blue text,
  handover_gas_bottles integer,
  return_gas_bottles integer,
  handover_bike_rails integer,
  return_bike_rails integer,
  handover_chairs integer,
  return_chairs integer,
  return_due_date date,
  return_due_time text,
  deposit_account_holder text,
  deposit_iban text,
  deposit_amount_eur numeric(10,2),
  deposit_status text not null default 'offen'
    check (deposit_status in ('offen', 'zurueckueberwiesen')),
  deposit_refunded_at date,
  handover_signature_url text,
  return_signature_url text,
  handover_signed_at timestamptz,
  return_signed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists handover_protocols_vehicle_id_idx
  on public.handover_protocols (vehicle_id);
create index if not exists handover_protocols_status_idx
  on public.handover_protocols (status);

create table if not exists public.handover_markers (
  id uuid primary key default gen_random_uuid(),
  protocol_id uuid not null references public.handover_protocols (id) on delete cascade,
  phase text not null check (phase in ('handover', 'return')),
  marker_no integer not null,
  sketch_view text not null check (sketch_view in ('front_left', 'rear_right')),
  x_pct numeric(6,3) not null,
  y_pct numeric(6,3) not null,
  note text not null default '',
  issue_type text
    check (
      issue_type is null
      or issue_type in (
        'beschaedigung',
        'fehlteil',
        'mehr_km',
        'service'
      )
    ),
  is_readonly boolean not null default false,
  source_marker_id uuid references public.handover_markers (id) on delete set null,
  damage_report_id uuid references public.damage_reports (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists handover_markers_protocol_id_idx
  on public.handover_markers (protocol_id);

create table if not exists public.handover_marker_photos (
  id uuid primary key default gen_random_uuid(),
  marker_id uuid not null references public.handover_markers (id) on delete cascade,
  photo_url text not null,
  created_at timestamptz not null default now()
);

create index if not exists handover_marker_photos_marker_id_idx
  on public.handover_marker_photos (marker_id);

grant select, insert, update, delete on table public.handover_protocols to anon;
grant select, insert, update, delete on table public.handover_protocols to authenticated;
grant select, insert, update, delete on table public.handover_protocols to service_role;

grant select, insert, update, delete on table public.handover_markers to anon;
grant select, insert, update, delete on table public.handover_markers to authenticated;
grant select, insert, update, delete on table public.handover_markers to service_role;

grant select, insert, update, delete on table public.handover_marker_photos to anon;
grant select, insert, update, delete on table public.handover_marker_photos to authenticated;
grant select, insert, update, delete on table public.handover_marker_photos to service_role;
