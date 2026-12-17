create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.products (
  id text primary key,
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  category text not null default 'Garden favourites',
  vegetarian boolean not null default true,
  tag text not null default 'FRESH DAILY',
  image_url text not null default '',
  stock_pieces integer not null default 0 check (stock_pieces >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'preparing', 'ready', 'dispatched', 'delivered', 'cancelled')),
  total_pieces integer not null default 0 check (total_pieces >= 0),
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null references public.products (id) on delete restrict,
  product_name text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity >= 50 and quantity % 50 = 0),
  line_total numeric(12, 2) not null check (line_total >= 0)
);

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_customer_phone_idx on public.orders (customer_phone);
create index order_items_order_id_idx on public.order_items (order_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

create function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order_id uuid;
  v_item jsonb;
  v_product public.products%rowtype;
  v_product_id text;
  v_quantity integer;
  v_total_pieces integer := 0;
  v_total_amount numeric(12, 2) := 0;
  v_seen_ids text[] := array[]::text[];
begin
  if length(trim(coalesce(p_customer_name, ''))) not between 2 and 120 then
    raise exception 'Enter a name between 2 and 120 characters.';
  end if;
  if length(trim(coalesce(p_customer_phone, ''))) not between 6 and 24
     or trim(p_customer_phone) !~ '^[+0-9 ()-]+$' then
    raise exception 'Enter a valid contact number.';
  end if;
  if length(trim(coalesce(p_delivery_address, ''))) not between 5 and 500 then
    raise exception 'Enter a delivery address between 5 and 500 characters.';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'The order items must be a list.';
  end if;
  if jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'The order must contain between 1 and 50 products.';
  end if;

  for v_item in
    select value from jsonb_array_elements(p_items) as rows(value)
    order by value ->> 'product_id'
  loop
    v_product_id := v_item ->> 'product_id';
    begin
      v_quantity := (v_item ->> 'quantity')::integer;
    exception when others then
      raise exception 'Each product quantity must be a whole number.';
    end;
    if v_product_id is null or v_quantity is null or v_quantity < 50 or v_quantity % 50 <> 0 then
      raise exception 'Each product must be ordered in boxes of at least 50 pieces.';
    end if;
    if v_product_id = any(v_seen_ids) then
      raise exception 'Each product can only appear once in the order.';
    end if;
    v_seen_ids := array_append(v_seen_ids, v_product_id);

    select * into v_product
    from public.products
    where id = v_product_id and active
    for update;
    if not found then
      raise exception 'A selected product is no longer available.';
    end if;
    if v_product.stock_pieces < v_quantity then
      raise exception 'Not enough stock for %; please contact Momoyaan.', v_product.name;
    end if;

    update public.products
    set stock_pieces = stock_pieces - v_quantity
    where id = v_product_id;

    v_total_pieces := v_total_pieces + v_quantity;
    v_total_amount := v_total_amount + (v_product.price * v_quantity);

    if v_order_id is null then
      insert into public.orders (customer_name, customer_phone, delivery_address)
      values (trim(p_customer_name), trim(p_customer_phone), trim(p_delivery_address))
      returning id into v_order_id;
    end if;

    insert into public.order_items (
      order_id, product_id, product_name, unit_price, quantity, line_total
    )
    values (
      v_order_id, v_product.id, v_product.name, v_product.price, v_quantity,
      v_product.price * v_quantity
    );
  end loop;

  if v_total_pieces < 200 then
    raise exception 'The combined minimum order is 200 pieces.';
  end if;

  update public.orders
  set total_pieces = v_total_pieces, total_amount = v_total_amount
  where id = v_order_id;

  return v_order_id;
end;
$$;

create function public.admin_set_order_status(p_order_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_previous_status text;
  v_item record;
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.';
  end if;
  if p_status is null or p_status not in ('pending', 'confirmed', 'preparing', 'ready', 'dispatched', 'delivered', 'cancelled') then
    raise exception 'Invalid order status.';
  end if;

  select status into v_previous_status
  from public.orders
  where id = p_order_id
  for update;
  if not found then
    raise exception 'Order not found.';
  end if;
  if v_previous_status = 'cancelled' and p_status <> 'cancelled' then
    raise exception 'Cancelled orders cannot be reopened.';
  end if;
  if p_status = 'cancelled' and v_previous_status in ('dispatched', 'delivered') then
    raise exception 'Dispatched or delivered orders cannot be cancelled.';
  end if;
  if v_previous_status = p_status then
    return;
  end if;

  update public.orders set status = p_status where id = p_order_id;

  if p_status = 'cancelled' then
    for v_item in
      select product_id, quantity from public.order_items where order_id = p_order_id
    loop
      update public.products
      set stock_pieces = stock_pieces + v_item.quantity
      where id = v_item.product_id;
    end loop;
  end if;
end;
$$;

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Admins can read their own allowlist entry"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

create policy "Public can read active products and admins can read all"
on public.products for select to anon, authenticated
using (active or (select public.is_admin()));

create policy "Admins can manage products"
on public.products for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Admins can read orders"
on public.orders for select to authenticated
using ((select public.is_admin()));

create policy "Admins can read order items"
on public.order_items for select to authenticated
using ((select public.is_admin()));

revoke all on public.admin_users, public.products, public.orders, public.order_items from anon, authenticated;
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant select on public.admin_users, public.orders, public.order_items to authenticated;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
revoke all on function public.place_order(text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, jsonb) to anon, authenticated;
revoke all on function public.admin_set_order_status(uuid, text) from public;
grant execute on function public.admin_set_order_status(uuid, text) to authenticated;

insert into public.products (
  id, name, description, price, category, vegetarian, tag, image_url, stock_pieces
) values
  ('veg', 'Veg momo', 'Fresh, light garden veggies spiced to perfection.', 5, 'Garden favourites', true, 'FRESH DAILY', 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85', 0),
  ('paneer', 'Paneer momo', 'Soft, rich cottage cheese with fresh herbs.', 6.5, 'Cheesy goodness', true, 'HERB-FILLED', 'https://images.unsplash.com/photo-1562802378-063ec186a863?auto=format&fit=crop&w=800&q=85', 0),
  ('corn-cheese', 'Corn cheese momo', 'Sweet golden corn packed with melted cheese.', 7.25, 'Cheesy goodness', true, 'GOLDEN & MELTY', 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=85', 0),
  ('mushroom', 'Mushroom', 'Savory, garlic-sautéed mushrooms full of flavor.', 6.5, 'Garden favourites', true, 'GARLIC SAVOURY', 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=85', 0),
  ('tofu', 'Tofu momo', 'Seasoned plant-based tofu for a light, healthy bite.', 6.5, 'Plant-based', true, 'PLANT POWER', 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85', 0)
on conflict (id) do nothing;
