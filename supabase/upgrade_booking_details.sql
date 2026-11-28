-- CycleHub Booking Details Upgrade Migration
-- Run this in Supabase Dashboard -> SQL Editor.
-- Safe to run on an existing project; preserves all RLS policies and notification triggers.

alter table public.service_bookings add column if not exists service_mode text not null default 'drop_off';
alter table public.service_bookings add column if not exists bike_brand text;
alter table public.service_bookings add column if not exists phone_number text;
alter table public.service_bookings add column if not exists address text;
alter table public.service_bookings add column if not exists landmark text;
alter table public.service_bookings add column if not exists notes text;
alter table public.service_bookings add column if not exists payment_method text not null default 'cash';
alter table public.service_bookings add column if not exists total_price numeric(12, 2);

-- Backfill total_price for existing bookings
update public.service_bookings
set total_price = price
where total_price is null;

-- Add value checks idempotently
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

-- Protect new booking columns from non-admin modification while keeping customer cancellation intact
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
