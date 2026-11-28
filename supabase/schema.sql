-- CycleHub canonical Supabase schema
-- Active public tables:
--   1. public.profiles         (registered Google users + role: 'customer' | 'admin')
--   2. public.service_bookings (detailed bike service appointments + customer cancel / admin workflow)
--   3. public.notifications    (real-time website notifications triggered on booking confirmation)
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
  customer_name text,
  customer_email text,
  service text not null,
  selected_services jsonb not null default '[]'::jsonb,
  price numeric(12, 2) not null,
  total_price numeric(12, 2),
  booking_date date not null,
  booking_time text not null,
  service_mode text not null default 'drop_off'
    check (service_mode in ('drop_off', 'home_service')),
  bike_type text,
  bike_brand text,
  phone_number text,
  address text,
  landmark text,
  notes text,
  payment_method text not null default 'cash'
    check (payment_method in ('cash', 'gcash_bank')),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Safe idempotent column additions for existing databases
alter table public.service_bookings add column if not exists customer_name text;
alter table public.service_bookings add column if not exists customer_email text;
alter table public.service_bookings add column if not exists selected_services jsonb not null default '[]'::jsonb;
alter table public.service_bookings add column if not exists service_mode text not null default 'drop_off';
alter table public.service_bookings add column if not exists bike_brand text;
alter table public.service_bookings add column if not exists phone_number text;
alter table public.service_bookings add column if not exists address text;
alter table public.service_bookings add column if not exists landmark text;
alter table public.service_bookings add column if not exists notes text;
alter table public.service_bookings add column if not exists payment_method text not null default 'cash';
alter table public.service_bookings add column if not exists total_price numeric(12, 2);

update public.service_bookings
set total_price = price
where total_price is null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'service_bookings_service_mode_check'
      and conrelid = 'public.service_bookings'::regclass
  ) then
    alter table public.service_bookings
      add constraint service_bookings_service_mode_check
      check (service_mode in ('drop_off', 'home_service'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'service_bookings_payment_method_check'
      and conrelid = 'public.service_bookings'::regclass
  ) then
    alter table public.service_bookings
      add constraint service_bookings_payment_method_check
      check (payment_method in ('cash', 'gcash_bank'));
  end if;
end $$;

create index if not exists service_bookings_user_id_idx on public.service_bookings(user_id);

-- 3. Notifications table
create table if not exists public.notifications (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  booking_id bigint references public.service_bookings(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_id_created_idx
  on public.notifications(user_id, created_at desc);

-- 4. Admin helper & security triggers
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

-- Customers may ONLY cancel their own pending/confirmed bookings; cannot confirm/complete or alter fields
create or replace function public.enforce_booking_update_permissions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'authenticated' and not public.is_admin() then
    if old.user_id is distinct from auth.uid() then
      raise exception 'Not authorized to update this booking.';
    end if;

    if new.user_id is distinct from old.user_id
       or new.customer_name is distinct from old.customer_name
       or new.customer_email is distinct from old.customer_email
       or new.service is distinct from old.service
       or new.selected_services is distinct from old.selected_services
       or new.price is distinct from old.price
       or new.total_price is distinct from old.total_price
       or new.booking_date is distinct from old.booking_date
       or new.booking_time is distinct from old.booking_time
       or new.service_mode is distinct from old.service_mode
       or new.bike_type is distinct from old.bike_type
       or new.bike_brand is distinct from old.bike_brand
       or new.phone_number is distinct from old.phone_number
       or new.address is distinct from old.address
       or new.landmark is distinct from old.landmark
       or new.notes is distinct from old.notes
       or new.payment_method is distinct from old.payment_method then
      raise exception 'Customers can only change booking status to cancelled.';
    end if;

    if old.status not in ('pending', 'confirmed') or new.status <> 'cancelled' then
      raise exception 'Customers can only cancel their own pending or confirmed bookings.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_booking_update_permissions on public.service_bookings;
create trigger trg_enforce_booking_update_permissions
  before update on public.service_bookings
  for each row execute function public.enforce_booking_update_permissions();

-- Automatically create a website notification when an admin confirms a booking
create or replace function public.notify_on_booking_confirmed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'confirmed' and old.status is distinct from 'confirmed' then
    insert into public.notifications (user_id, booking_id, title, message)
    values (
      new.user_id,
      new.id,
      'Booking Accepted',
      format(
        'Your booking for %s on %s at %s has been confirmed by CycleHub!',
        new.service,
        to_char(new.booking_date, 'Mon DD, YYYY'),
        new.booking_time
      )
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_on_booking_confirmed on public.service_bookings;
create trigger trg_notify_on_booking_confirmed
  after update of status on public.service_bookings
  for each row execute function public.notify_on_booking_confirmed();

-- 5. Row Level Security
alter table public.profiles enable row level security;
alter table public.service_bookings enable row level security;
alter table public.notifications enable row level security;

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
  with check (
    (user_id = auth.uid() and status = 'pending')
    or public.is_admin()
  );

drop policy if exists "bookings read" on public.service_bookings;
drop policy if exists "Users and admins can read bookings" on public.service_bookings;
create policy "Users and admins can read bookings"
  on public.service_bookings for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Users can cancel own bookings" on public.service_bookings;
create policy "Users can cancel own bookings"
  on public.service_bookings for update
  using (user_id = auth.uid() and status in ('pending', 'confirmed'))
  with check (user_id = auth.uid() and status = 'cancelled');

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

-- Notifications policies
drop policy if exists "Users can view own notifications" on public.notifications;
create policy "Users can view own notifications"
  on public.notifications for select
  using (user_id = auth.uid());

drop policy if exists "Users can mark own notifications read" on public.notifications;
create policy "Users can mark own notifications read"
  on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Realtime publications
do $$
begin
  alter publication supabase_realtime add table public.service_bookings;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception
  when duplicate_object then null;
end $$;

-- 6. Auto-create/update profile when a Google user signs up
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

-- 7. Before User Created Auth Hook: allow strictly @gmail.com emails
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
