create table if not exists restaurants (
  id text primary key, name text not null, city text not null, cuisine text not null, description text not null,
  lat double precision not null, lng double precision not null, rating double precision not null,
  open_hours text not null, is_open boolean not null, price_band int not null
);
create table if not exists dishes (
  id text primary key, restaurant_id text not null references restaurants, name text not null,
  veg_type text not null check (veg_type in ('veg','egg','nonveg')), jain_friendly boolean not null,
  spice_level int not null check (spice_level between 0 and 5), allergens text[] not null,
  price int not null check (price > 0), prep_minutes int not null, rating double precision not null
);
create index if not exists dishes_restaurant on dishes (restaurant_id);

create table if not exists users (
  id uuid primary key default gen_random_uuid(), email text unique, password_hash text, name text not null default 'Guest',
  diet text not null default 'nonveg' check (diet in ('veg','jain','eggetarian','nonveg')),
  allergens text[] not null default '{}', city text not null, address text, lat double precision, lng double precision,
  budget int not null default 500 check (budget > 0), source text not null default 'web', created_at timestamptz not null default now()
);
-- bearer tokens ('api') and browser sessions ('session'); only the SHA-256 is stored
create table if not exists tokens (
  hash text primary key, user_id uuid not null references users on delete cascade,
  kind text not null check (kind in ('api','session')), expires_at timestamptz not null
);
create table if not exists carts (
  user_id uuid primary key references users on delete cascade, restaurant_id text references restaurants, version int not null default 0
);
create table if not exists cart_items (
  user_id uuid not null references users on delete cascade, dish_id text not null references dishes,
  qty int not null check (qty between 1 and 50), primary key (user_id, dish_id)
);
alter table cart_items add column if not exists added_by text[] not null default '{}';
-- a shared link: friends add to the host's cart for a few hours, see nothing else of the host, and cannot order
create table if not exists groups (
  code text primary key, host_id uuid not null unique references users on delete cascade, expires_at timestamptz not null
);
-- a preview is the confirmation id: bound to one user and one cart version, consumed once
create table if not exists previews (
  id text primary key, user_id uuid not null references users on delete cascade, cart_version int not null,
  snapshot jsonb not null, total int not null, expires_at timestamptz not null, order_id text,
  created_at timestamptz not null default now()
);
-- a profile change voids every open preview of that user, so that lookup needs its own small index
create index if not exists previews_open on previews (user_id) where order_id is null;
create table if not exists orders (
  id text primary key, user_id uuid not null references users on delete cascade, restaurant_id text not null references restaurants,
  items jsonb not null, total int not null, eta_minutes int not null, preview_id text not null unique references previews,
  placed_at timestamptz not null default now(), cancelled_at timestamptz
);
create index if not exists orders_user on orders (user_id, placed_at desc);
create table if not exists messages (
  id bigserial primary key, user_id uuid not null references users on delete cascade, role text not null check (role in ('user','assistant')),
  content text not null, meta jsonb not null default '{}', created_at timestamptz not null default now()
);
create index if not exists messages_user on messages (user_id, id);
-- one row per tool call: the audit trail and the numbers for observability
create table if not exists events (
  id bigserial primary key, user_id uuid, source text not null, tool text not null, ok boolean not null,
  code text, ms int not null, created_at timestamptz not null default now()
);
create index if not exists events_time on events (created_at);
create table if not exists rate_limits (key text not null, bucket bigint not null, n int not null default 1, primary key (key, bucket));
