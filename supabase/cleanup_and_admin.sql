-- CycleHub Cleanup & Admin Role Migration Script
-- Run this in Supabase Dashboard -> SQL Editor.
-- Keeps ONLY the 2 active tables: public.profiles and public.service_bookings.

-- 1. Add role column to public.profiles (and backfill email/avatar/role if needed)
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists updated_at timestamptz not null default now();
alter table public.profiles
  add column if not exists role text not null default 'customer';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_role_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_check check (role in ('customer', 'admin'));
  end if;
end $$;

-- Preserve any existing admin roles from the legacy public.user_roles table before dropping it
do $$
begin
  if to_regclass('public.user_roles') is not null then
    update public.profiles p
    set role = 'admin'
    from public.user_roles ur
    where ur.user_id = p.id and ur.role = 'admin';
  end if;
end $$;

-- Backfill missing emails on profiles from auth.users
update public.profiles p
set
  email = coalesce(p.email, u.email),
  full_name = coalesce(nullif(p.full_name, ''), u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', ''),
  avatar_url = coalesce(nullif(p.avatar_url, ''), u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture', '')
from auth.users u
where u.id = p.id;

-- 2. Update is_admin() to read from public.profiles
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 3. Prevent logged-in non-admins from escalating their own role
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.role() = 'authenticated'
     and not public.is_admin() then
    raise exception 'Not authorized to change role.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_self_escalation on public.profiles;
create trigger trg_prevent_role_self_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- 4. Update handle_new_user() so it no longer writes to the removed user_roles table
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', '')
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();

  return new;
end;
$$;

-- 5. Refresh RLS policies on profiles & service_bookings
alter table public.profiles enable row level security;
alter table public.service_bookings enable row level security;

drop policy if exists "own profile read" on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

drop policy if exists "own profile update" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Admins can update all profiles" on public.profiles;
create policy "Admins can update all profiles"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "own bookings insert" on public.service_bookings;
drop policy if exists "Users and admins can insert bookings" on public.service_bookings;
create policy "Users and admins can insert bookings"
  on public.service_bookings for insert
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "bookings read" on public.service_bookings;
drop policy if exists "Users and admins can read bookings" on public.service_bookings;
create policy "Users and admins can read bookings"
  on public.service_bookings for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "admin update bookings" on public.service_bookings;
drop policy if exists "Admins can update bookings" on public.service_bookings;
create policy "Admins can update bookings"
  on public.service_bookings for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete bookings" on public.service_bookings;
create policy "Admins can delete bookings"
  on public.service_bookings for delete
  using (public.is_admin());

-- 6. Drop the now-redundant user_roles table
drop table if exists public.user_roles cascade;

-- 7. Promote your admin Gmail account (change email if different)
update public.profiles
set role = 'admin'
where lower(email) = lower('noelpadica2015@gmail.com');

-- 8. Verify remaining tables in public schema
select
  relname as table_name,
  n_live_tup as estimated_rows
from pg_stat_user_tables
where schemaname = 'public'
order by relname;
