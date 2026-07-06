-- ALREADY RAN v1? Paste this into Supabase SQL Editor -> Run.
-- Adds sale columns and the reviews table. Safe to run once.

alter table products add column if not exists sale_price_cents integer check (sale_price_cents >= 0);
alter table products add column if not exists sale_ends_at timestamptz;

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists reviews_product_idx on reviews (product_id);
alter table reviews enable row level security;
