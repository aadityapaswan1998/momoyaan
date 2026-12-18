alter table public.orders
  add column if not exists payment_method text not null default 'cod'
    check (payment_method in ('cod', 'online')),
  add column if not exists payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded'));

drop function if exists public.place_order(text, text, text, jsonb);

create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_items jsonb,
  p_payment_method text default 'cod'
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
  v_payment_method text := coalesce(p_payment_method, 'cod');
begin
  if v_payment_method not in ('cod', 'online') then
    raise exception 'Choose a valid payment option.';
  end if;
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
      insert into public.orders (
        customer_name, customer_phone, delivery_address, payment_method, payment_status
      )
      values (
        trim(p_customer_name), trim(p_customer_phone), trim(p_delivery_address),
        v_payment_method, 'pending'
      )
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

create or replace function public.admin_set_payment_status(p_order_id uuid, p_payment_status text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.';
  end if;
  if p_payment_status is null or p_payment_status not in ('pending', 'paid', 'failed', 'refunded') then
    raise exception 'Invalid payment status.';
  end if;
  if not exists (select 1 from public.orders where id = p_order_id) then
    raise exception 'Order not found.';
  end if;
  update public.orders
  set payment_status = p_payment_status
  where id = p_order_id;
end;
$$;

revoke all on function public.admin_set_payment_status(uuid, text) from public;
grant execute on function public.admin_set_payment_status(uuid, text) to authenticated;
revoke all on function public.place_order(text, text, text, jsonb, text) from public;
grant execute on function public.place_order(text, text, text, jsonb, text) to anon, authenticated;
