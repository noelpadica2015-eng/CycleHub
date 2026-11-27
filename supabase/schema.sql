-- CycleHub (service-only) schema + Google-only (@gmail.com) authentication.
-- Safe to run in the Supabase SQL Editor on a fresh or existing project.

-- 1. Profiles table linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

-- 2. User roles & service bookings
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin'))
);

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
  created_at timestamptz default now()
);

create index if not exists service_bookings_user_id_idx on public.service_bookings(user_id);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

-- 3. Row Level Security
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.service_bookings enable row level security;

drop policy if exists "own profile read" on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "own profile update" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "own role read" on public.user_roles;
create policy "own role read"
  on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "own bookings insert" on public.service_bookings;
create policy "own bookings insert"
  on public.service_bookings for insert
  with check (user_id = auth.uid());

drop policy if exists "bookings read" on public.service_bookings;
create policy "bookings read"
  on public.service_bookings for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "admin update bookings" on public.service_bookings;
create policy "admin update bookings"
  on public.service_bookings for update
  using (public.is_admin())
  with check (public.is_admin());

do $$
begin
  alter publication supabase_realtime add table public.service_bookings;
exception
  when duplicate_object then null;
end $$;

-- 4. Auto-create/update profile & role when a Google user signs up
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

  insert into public.user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Before User Created Auth Hook: allow strictly @gmail.com emails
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

-- After signing in with your own Google (@gmail.com) account, make it admin:
-- update public.user_roles set role = 'admin' where user_id = (select id from auth.users where email = 'YOUR_EMAIL@gmail.com');
