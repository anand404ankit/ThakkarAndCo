-- Drafts can be saved with only the Basic details; PAN is required once a client is active.
-- PAN stays unique when present (Postgres allows many NULLs in a unique column).

alter table public.clients alter column pan drop not null;

alter table public.clients
  add constraint clients_active_requires_pan
  check (status <> 'active' or pan is not null);
