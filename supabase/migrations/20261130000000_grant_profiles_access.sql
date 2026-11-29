-- Newer Supabase projects don't automatically grant API roles access to tables
-- created in SQL. Without these grants, signed-in users can't read their own
-- profile/role and the app sends them back to /login.

-- Signed-in users: read-only (Row Level Security still applies).
grant select on table public.profiles to authenticated;

-- Server-side admin client (Team page): full access. service_role bypasses RLS.
grant select, insert, update, delete on table public.profiles to service_role;

-- Role helper used by future RLS policies.
grant execute on function public.current_user_role() to authenticated;
