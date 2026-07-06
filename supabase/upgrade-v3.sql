-- v2 -> v3: adds stock tracking. Paste into Supabase SQL Editor -> Run.
-- stock = NULL means "not tracked / always available"
-- stock = 0 means "out of stock" (Buy button disables itself)

alter table products add column if not exists stock integer check (stock >= 0);

-- Give the demo products believable stock levels:
-- most in healthy supply, some "Only X left", a couple sold out.
update products set stock =
  case
    when random() < 0.10 then 0
    when random() < 0.35 then 1 + floor(random() * 5)::int
    else 8 + floor(random() * 40)::int
  end
where store_id::text like 'aaaa%';
