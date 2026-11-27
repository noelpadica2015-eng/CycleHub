-- CycleHub Booking Cancellation, Notifications & Realtime Migration
-- Run this in Supabase Dashboard -> SQL Editor on your existing CycleHub project.

-- 1. Store customer Google email on service_bookings & backfill existing rows
alter table public.service_bookings add column if not exists customer_email text;

update public.service_bookings sb
set customer_email = p.email
from public.profiles p
where p.id = sb.user_id and sb.customer_email is null;

-- 2. Create public.notifications table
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

-- 3. Trigger: Customers can ONLY cancel their own pending/confirmed bookings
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
       or new.customer_email is distinct from old.customer_email
       or new.service is distinct from old.service
       or new.price is distinct from old.price
       or new.booking_date is distinct from old.booking_date
       or new.booking_time is distinct from old.booking_time
       or new.bike_type is distinct from old.bike_type then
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

-- 4. Trigger: Automatically notify customer when an admin confirms a booking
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

-- 5. RLS policies for customer cancellation & notifications
alter table public.service_bookings enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Users and admins can insert bookings" on public.service_bookings;
create policy "Users and admins can insert bookings"
  on public.service_bookings for insert
  with check (
    (user_id = auth.uid() and status = 'pending')
    or public.is_admin()
  );

drop policy if exists "Users can cancel own bookings" on public.service_bookings;
create policy "Users can cancel own bookings"
  on public.service_bookings for update
  using (user_id = auth.uid() and status in ('pending', 'confirmed'))
  with check (user_id = auth.uid() and status = 'cancelled');

drop policy if exists "Users can view own notifications" on public.notifications;
create policy "Users can view own notifications"
  on public.notifications for select
  using (user_id = auth.uid());

drop policy if exists "Users can mark own notifications read" on public.notifications;
create policy "Users can mark own notifications read"
  on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- 6. Enable Supabase Realtime for service_bookings & notifications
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
