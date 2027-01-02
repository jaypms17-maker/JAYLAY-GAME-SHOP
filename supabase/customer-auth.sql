-- JAYLAY GAME SHOP · Customer accounts → order history
-- Run once in the Supabase SQL Editor AFTER schema.sql.
-- Additive only: does not touch game_packages, prices, admin roles, or existing policies.
-- Existing (guest) orders keep user_id = NULL and stay invisible to customers.

begin;

-- 1) Link orders to the customer who placed them
alter table public.topup_orders
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists topup_orders_user_idx
  on public.topup_orders (user_id, created_at desc);

-- 2) Signed-in customers may read ONLY their own orders (read-only; no insert/update/delete)
grant select on public.topup_orders to authenticated;

drop policy if exists "customers read own topup orders" on public.topup_orders;
create policy "customers read own topup orders" on public.topup_orders
  for select to authenticated
  using (user_id is not null and user_id = (select auth.uid()));

-- 3) Same RPC as schema.sql (same signature, same validation); only adds user_id = auth.uid().
--    auth.uid() is NULL for guests, so guest checkout keeps working unchanged.
create or replace function public.create_topup_order(
  p_package_id uuid,
  p_player_id text,
  p_server_id text,
  p_contact text
)
returns table (order_code text, package_name text, game text, price_lak bigint)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_pkg public.game_packages%rowtype;
  v_code text;
begin
  select * into v_pkg
  from public.game_packages
  where id = p_package_id and is_active = true;

  if not found then
    raise exception 'PACKAGE_NOT_AVAILABLE';
  end if;

  if p_player_id is null or p_player_id !~ '^[0-9]{5,12}$' then
    raise exception 'INVALID_PLAYER_ID';
  end if;

  if v_pkg.game = 'mlbb' then
    if p_server_id is null or p_server_id !~ '^[0-9]{3,6}$' then
      raise exception 'INVALID_SERVER_ID';
    end if;
  else
    p_server_id := null;
  end if;

  if p_contact is null or p_contact !~ '^\+?[0-9]{8,15}$' then
    raise exception 'INVALID_CONTACT';
  end if;

  v_code := 'TU-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));

  insert into public.topup_orders
    (order_code, package_id, game, package_name, player_id, server_id, contact, price_lak, user_id)
  values
    (v_code, v_pkg.id, v_pkg.game, v_pkg.name, p_player_id, p_server_id, p_contact, v_pkg.price_lak, auth.uid());

  return query select v_code, v_pkg.name, v_pkg.game, v_pkg.price_lak;
end;
$$;

revoke all on function public.create_topup_order(uuid, text, text, text) from public;
grant execute on function public.create_topup_order(uuid, text, text, text) to anon, authenticated;

commit;
