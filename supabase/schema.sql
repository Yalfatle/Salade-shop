-- FRESH INSTALL: paste this whole file into Supabase SQL Editor -> Run.
-- (Already ran the v1 schema? Use upgrade-v2.sql instead.)

create extension if not exists "pgcrypto";

create table if not exists stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  name text not null,
  description text,
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'EUR',
  image_url text,
  tag text,
  sale_price_cents integer check (sale_price_cents >= 0),
  sale_ends_at timestamptz,
  stock integer check (stock >= 0),
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists products_store_idx on products (store_id);
create index if not exists products_tag_idx on products (tag);
create index if not exists reviews_product_idx on reviews (product_id);

alter table stores enable row level security;
alter table products enable row level security;
alter table reviews enable row level security;
