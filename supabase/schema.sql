-- JAYLAY GAME SHOP · Phase 2 (Top-up)
-- Run this whole file once in the Supabase SQL Editor.

begin;

-- 1) Packages: publicly readable only while is_active = true
create table if not exists public.game_packages (
  id uuid primary key default gen_random_uuid(),
  game text not null check (game in ('mlbb', 'freefire', 'pubgm')),
  category text not null default 'topup' check (category in ('topup', 'pass')),
  name text not null check (char_length(name) between 1 and 120),
  amount integer check (amount > 0),              -- diamonds / UC (null for passes)
  bonus_amount integer not null default 0 check (bonus_amount >= 0),
  price_lak bigint not null check (price_lak > 0),
  badge text check (char_length(badge) <= 20),     -- e.g. 'HOT', 'BEST'
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists game_packages_listing_idx
  on public.game_packages (category, game, is_active, sort_order);

alter table public.game_packages enable row level security;
revoke all on public.game_packages from anon, authenticated;
grant select on public.game_packages to anon, authenticated;

drop policy if exists "read active packages" on public.game_packages;
create policy "read active packages" on public.game_packages
  for select to anon, authenticated
  using (is_active = true);

-- 2) Orders: no direct access for anon/authenticated; created only via RPC below
create table if not exists public.topup_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  package_id uuid not null references public.game_packages(id) on delete restrict,
  game text not null,
  package_name text not null,
  player_id text not null check (player_id ~ '^[0-9]{5,12}$'),
  server_id text check (server_id is null or server_id ~ '^[0-9]{3,6}$'),
  contact text not null check (contact ~ '^\+?[0-9]{8,15}$'),
  price_lak bigint not null check (price_lak > 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'processing', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists topup_orders_status_idx on public.topup_orders (status, created_at desc);

alter table public.topup_orders enable row level security;
revoke all on public.topup_orders from anon, authenticated;

-- 3) RPC: validates input, snapshots the price from the DB, inserts the order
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
    (order_code, package_id, game, package_name, player_id, server_id, contact, price_lak)
  values
    (v_code, v_pkg.id, v_pkg.game, v_pkg.name, p_player_id, p_server_id, p_contact, v_pkg.price_lak);

  return query select v_code, v_pkg.name, v_pkg.game, v_pkg.price_lak;
end;
$$;

revoke all on function public.create_topup_order(uuid, text, text, text) from public;
grant execute on function public.create_topup_order(uuid, text, text, text) to anon, authenticated;

commit;

-- 4) Example packages (edit prices before going live)
insert into public.game_packages (game, category, name, amount, bonus_amount, price_lak, badge, sort_order) values
  ('mlbb',     'topup', '86 Diamonds',            78,   8,   35000, null,   10),
  ('mlbb',     'topup', '172 Diamonds',           156,  16,  68000, 'HOT',  20),
  ('mlbb',     'topup', '257 Diamonds',           234,  23,  99000, null,   30),
  ('mlbb',     'topup', '706 Diamonds',           625,  81,  265000, 'BEST', 40),
  ('freefire', 'topup', '100 Diamonds',           100,  0,   22000, null,   10),
  ('freefire', 'topup', '310 Diamonds',           310,  0,   65000, 'HOT',  20),
  ('freefire', 'topup', '520 Diamonds',           520,  0,   108000, null,  30),
  ('freefire', 'topup', '1060 Diamonds',          1060, 0,   215000, 'BEST', 40),
  ('pubgm',    'topup', '60 UC',                  60,   0,   20000, null,   10),
  ('pubgm',    'topup', '325 UC',                 300,  25,  98000, 'HOT',  20),
  ('pubgm',    'topup', '660 UC',                 600,  60,  195000, null,  30),
  ('pubgm',    'topup', '1800 UC',                1500, 300, 480000, 'BEST', 40),
  ('mlbb',     'pass',  'Weekly Diamond Pass',    null, 0,   42000, 'HOT',  10),
  ('mlbb',     'pass',  'Twilight Pass',          null, 0,   210000, null,  20),
  ('freefire', 'pass',  'Weekly Membership',      null, 0,   42000, null,   10),
  ('freefire', 'pass',  'Monthly Membership',     null, 0,   200000, null,  20),
  ('pubgm',    'pass',  'Royale Pass (Elite)',    null, 0,   210000, null,  10);
