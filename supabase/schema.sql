-- CycleHub canonical Supabase schema (Google-only @gmail.com auth + Admin Dashboard).
-- Active public tables:
--   1. public.profiles         (registered Google users + role: 'customer' | 'admin')
--   2. public.service_bookings (bike service appointments)
-- Safe to run in the Supabase SQL Editor on a fresh or existing project.

-- 1. Profiles table linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists role text not null default 'customer';
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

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

-- 2. Service bookings table
create table if not exists public.service_bookings (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  service text not null,
  price numeric(12, 2) not null,
  booking_date date not null,
  booking_time text not null,
  bike_type text,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists service_bookings_user_id_idx on public.service_bookings(user_id);

-- 3. Admin helper & role self-escalation protection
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

-- 4. Row Level Security
alter table public.profiles enable row level security;
alter table public.service_bookings enable row level security;

-- Profiles policies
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

-- Service bookings policies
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

-- Realtime updates for bookings
do $$
begin
  alter publication supabase_realtime add table public.service_bookings;
exception
  when duplicate_object then null;
end $$;

-- 5. Auto-create/update profile when a Google user signs up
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Before User Created Auth Hook: allow strictly @gmail.com emails
create or replace function public.hook_restrict_gmail_only(event jsonb)
returns jsonb
language plpgsql
as $$
declare
  user_email text;
begin
  user_email := lower(coalesce(event->'user'->>'email', ''));

  if user_email not like '%@gmail.com' then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'Only @gmail.com accounts are allowed to create an account.'
      )
    );
  end if;

  return '{}'::jsonb;
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_restrict_gmail_only(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_restrict_gmail_only(jsonb) from authenticated, anon, public;

-- Promote your Gmail account to admin after your first Google sign-in:
-- update public.profiles set role = 'admin' where lower(email) = lower('noelpadica2015@gmail.com');
