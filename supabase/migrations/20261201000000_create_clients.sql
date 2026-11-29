-- Clients onboarded by the firm. See docs/04-client-onboarding.md

create table public.clients (
  id uuid primary key default gen_random_uuid(),

  -- Basic details
  client_type text not null
    check (client_type in ('individual', 'huf', 'firm', 'llp', 'company', 'trust')),
  name text not null check (length(trim(name)) > 0),
  date_of_birth date, -- date of incorporation/formation for non-individuals
  email text,
  mobile text check (mobile ~ '^[6-9][0-9]{9}$'),

  -- Address
  address_line text,
  city text,
  state_code text check (state_code ~ '^[0-9]{2}$'), -- GST state code, e.g. '36' Telangana
  pincode text check (pincode ~ '^[1-9][0-9]{5}$'),

  -- Tax identifiers
  pan text not null unique check (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$'),
  aadhaar_last4 text check (aadhaar_last4 ~ '^[0-9]{4}$'), -- only the last 4 digits are stored
  gstin text unique check (gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  tan text check (tan ~ '^[A-Z]{4}[0-9]{5}[A-Z]$'),

  -- Engagement
  services text[] not null default '{}'
    check (services <@ array['itr', 'gst']::text[]),
  assigned_to uuid references public.profiles (id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'active', 'inactive')),
  notes text,

  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index clients_name_idx on public.clients (lower(name));
create index clients_assigned_to_idx on public.clients (assigned_to);
create index clients_status_idx on public.clients (status);

-- Keep updated_at current on every update.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger clients_set_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

-- Row Level Security
alter table public.clients enable row level security;

create policy "active team members can view clients"
  on public.clients for select
  to authenticated
  using (public.current_user_role() is not null);

create policy "admin and staff can add clients"
  on public.clients for insert
  to authenticated
  with check (public.current_user_role() in ('admin', 'staff'));

create policy "admin and staff can edit clients"
  on public.clients for update
  to authenticated
  using (public.current_user_role() in ('admin', 'staff'))
  with check (public.current_user_role() in ('admin', 'staff'));

create policy "admins can delete clients"
  on public.clients for delete
  to authenticated
  using (public.current_user_role() = 'admin');

-- Table privileges (newer Supabase projects don't grant these automatically).
-- RLS above still decides which rows each user can touch.
grant select, insert, update, delete on table public.clients to authenticated;
grant select, insert, update, delete on table public.clients to service_role;
