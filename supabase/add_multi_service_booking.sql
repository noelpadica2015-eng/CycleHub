-- CycleHub Multi-Service Selection Migration
-- Run this in Supabase Dashboard -> SQL Editor.
-- Adds customer_name and selected_services (JSONB) to public.service_bookings.

alter table public.service_bookings add column if not exists customer_name text;
alter table public.service_bookings add column if not exists selected_services jsonb not null default '[]'::jsonb;

-- Backfill selected_services for any existing single-service bookings
update public.service_bookings
set selected_services = jsonb_build_array(
  jsonb_build_object(
    'id', lower(regexp_replace(service, '[^a-zA-Z0-9]+', '-', 'g')),
    'name', service,
    'price', price
  )
)
where selected_services = '[]'::jsonb or selected_services is null;

-- Backfill customer_name from profiles where missing
update public.service_bookings sb
set customer_name = p.full_name
from public.profiles p
where p.id = sb.user_id and (sb.customer_name is null or sb.customer_name = '');

-- Keep customer update guard covering the new columns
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
