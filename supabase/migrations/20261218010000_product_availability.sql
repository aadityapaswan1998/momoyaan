alter table public.products
  add column if not exists in_stock boolean not null default true;

create or replace function public.admin_set_product_availability(p_product_id text, p_in_stock boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.';
  end if;
  if p_product_id is null or p_in_stock is null then
    raise exception 'Product and availability are required.';
  end if;
  if not exists (select 1 from public.products where id = p_product_id) then
    raise exception 'Product not found.';
  end if;
  update public.products
  set in_stock = p_in_stock
  where id = p_product_id;
end;
$$;

revoke all on function public.admin_set_product_availability(text, boolean) from public;
grant execute on function public.admin_set_product_availability(text, boolean) to authenticated;

create or replace function public.check_order_item_availability()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1
    from public.products
    where id = new.product_id
      and active = true
      and in_stock = true
  ) then
    raise exception 'A selected product is out of stock.';
  end;
  return new;
end;
$$;

drop trigger if exists order_items_check_availability on public.order_items;

create trigger order_items_check_availability
before insert on public.order_items
for each row execute function public.check_order_item_availability();
