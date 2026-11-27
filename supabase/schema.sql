-- CycleHub (service-only) schema. Run in the Supabase SQL Editor.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, created_at timestamptz default now()
);
create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','admin'))
);
create table public.service_bookings (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  service text not null, price numeric(12,2) not null,
  booking_date date not null, booking_time text not null, bike_type text,
  status text not null default 'pending'
    check (status in ('pending','confirmed','completed','cancelled')),
  created_at timestamptz default now()
);
create index on public.service_bookings(user_id);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  insert into public.user_roles(user_id, role) values (new.id, 'customer');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table profiles enable row level security;
alter table user_roles enable row level security;
alter table service_bookings enable row level security;

create policy "own profile read" on profiles for select using (id = auth.uid() or is_admin());
create policy "own profile update" on profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "own role read" on user_roles for select using (user_id = auth.uid() or is_admin());
create policy "own bookings insert" on service_bookings for insert with check (user_id = auth.uid());
create policy "bookings read" on service_bookings for select using (user_id = auth.uid() or is_admin());
create policy "admin update bookings" on service_bookings for update using (is_admin()) with check (is_admin());

alter publication supabase_realtime add table service_bookings;

-- After registering your own account, make it admin:
-- update public.user_roles set role='admin' where user_id = (select id from auth.users where email='YOUR_EMAIL');
