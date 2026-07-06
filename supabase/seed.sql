-- DEMO DATA. Run AFTER schema.sql (or upgrade-v2.sql).
-- 12 stores, ~48 products, sales with real end dates, and reviews on everything.
-- Safe to re-run: it wipes and reseeds the demo stores each time.

-- Clean out previous demo data (cascades to products and reviews)
delete from stores where id::text like 'aaaa%';

insert into stores (id, name, slug, description) values
  ('aaaa0001-0000-4000-8000-000000000001', 'Romaine Empire',    'romaine-empire',    'Books, maps and things that outlasted actual empires.'),
  ('aaaa0002-0000-4000-8000-000000000002', 'Crouton Couture',   'crouton-couture',   'Crunchy fashion for people with taste.'),
  ('aaaa0003-0000-4000-8000-000000000003', 'The Beet Drop',     'the-beet-drop',     'Vinyl, synths and beats. Mostly beets.'),
  ('aaaa0004-0000-4000-8000-000000000004', 'Kale Yeah Ceramics','kale-yeah-ceramics','Hand-thrown mugs and bowls with attitude.'),
  ('aaaa0005-0000-4000-8000-000000000005', 'Olive You Jewelry', 'olive-you-jewelry', 'Small shiny things that say it for you.'),
  ('aaaa0006-0000-4000-8000-000000000006', 'Thyme Machine',     'thyme-machine',     'Vintage watches and clocks. We are never late.'),
  ('aaaa0007-0000-4000-8000-000000000007', 'Lettuce Play',      'lettuce-play',      'Board games, card games, and dice you will lose under the sofa.'),
  ('aaaa0008-0000-4000-8000-000000000008', 'Peas & Quiet',      'peas-and-quiet',    'Candles, teas and other excuses to ignore your phone.'),
  ('aaaa0009-0000-4000-8000-000000000009', 'Ranch Hand Tools',  'ranch-hand-tools',  'Serious tools for unserious weekend projects.'),
  ('aaaa000a-0000-4000-8000-00000000000a', 'Vinaigrette Vintage','vinaigrette-vintage','Curated second-hand gems, well dressed as always.'),
  ('aaaa000b-0000-4000-8000-00000000000b', 'Caesar''s Palate',  'caesars-palate',    'Gourmet pantry goods worthy of an emperor.'),
  ('aaaa000c-0000-4000-8000-00000000000c', 'The Dressing Room', 'the-dressing-room', 'Home decor that ties the whole salad together.');

insert into products (store_id, name, description, price_cents, tag, image_url) values
  -- Romaine Empire (books)
  ('aaaa0001-0000-4000-8000-000000000001', 'Atlas of Lost Cities', 'Hardcover, maps of places that no longer exist.', 3400, 'books',  'https://picsum.photos/seed/salade101/600/450'),
  ('aaaa0001-0000-4000-8000-000000000001', 'First-Edition Poetry Bundle', 'Three slim volumes, one big mood.', 5200, 'books', 'https://picsum.photos/seed/salade102/600/450'),
  ('aaaa0001-0000-4000-8000-000000000001', 'Antique Star Chart', 'Framed reproduction, 1780s celestial map.', 8900, 'maps', 'https://picsum.photos/seed/salade103/600/450'),
  ('aaaa0001-0000-4000-8000-000000000001', 'Leather Reading Journal', 'For pretending you will annotate.', 2400, 'stationery', 'https://picsum.photos/seed/salade104/600/450'),
  -- Crouton Couture (fashion)
  ('aaaa0002-0000-4000-8000-000000000002', 'Toasted Linen Shirt', 'Breathable, crisp, golden-hour approved.', 6900, 'shirts', 'https://picsum.photos/seed/salade201/600/450'),
  ('aaaa0002-0000-4000-8000-000000000002', 'Baguette Tote Bag', 'Fits one baguette or two novels.', 3200, 'bags', 'https://picsum.photos/seed/salade202/600/450'),
  ('aaaa0002-0000-4000-8000-000000000002', 'Crumb-Proof Scarf', 'Wool blend. Crumbs slide right off. Probably.', 4500, 'accessories', 'https://picsum.photos/seed/salade203/600/450'),
  ('aaaa0002-0000-4000-8000-000000000002', 'Sourdough Beanie', 'Slow-fermented style.', 2800, 'accessories', 'https://picsum.photos/seed/salade204/600/450'),
  -- The Beet Drop (music)
  ('aaaa0003-0000-4000-8000-000000000003', 'Deep Roots LP', 'Limited pressing, magenta vinyl.', 3800, 'vinyl', 'https://picsum.photos/seed/salade301/600/450'),
  ('aaaa0003-0000-4000-8000-000000000003', 'Pocket Synthesizer', 'Eight voices, infinite regret for your neighbours.', 12900, 'gear', 'https://picsum.photos/seed/salade302/600/450'),
  ('aaaa0003-0000-4000-8000-000000000003', 'Studio Headphones', 'Closed back, open mind.', 15900, 'gear', 'https://picsum.photos/seed/salade303/600/450'),
  ('aaaa0003-0000-4000-8000-000000000003', 'Crate of Mystery 45s', 'Ten singles. No refunds on taste.', 2500, 'vinyl', 'https://picsum.photos/seed/salade304/600/450'),
  -- Kale Yeah Ceramics
  ('aaaa0004-0000-4000-8000-000000000004', 'Morning Ritual Mug', 'Holds 400ml of personality.', 2600, 'mugs', 'https://picsum.photos/seed/salade401/600/450'),
  ('aaaa0004-0000-4000-8000-000000000004', 'Speckled Ramen Bowl', 'Wide enough for ambition.', 4200, 'bowls', 'https://picsum.photos/seed/salade402/600/450'),
  ('aaaa0004-0000-4000-8000-000000000004', 'Wobbly Bud Vase', 'The wobble is intentional. Mostly.', 3100, 'vases', 'https://picsum.photos/seed/salade403/600/450'),
  ('aaaa0004-0000-4000-8000-000000000004', 'Glazed Serving Platter', 'For hosting like you mean it.', 5800, 'bowls', 'https://picsum.photos/seed/salade404/600/450'),
  -- Olive You Jewelry
  ('aaaa0005-0000-4000-8000-000000000005', 'Hammered Silver Ring', 'Handmade, slightly imperfect, entirely charming.', 7400, 'rings', 'https://picsum.photos/seed/salade501/600/450'),
  ('aaaa0005-0000-4000-8000-000000000005', 'Olive Branch Pendant', 'Peace offering, wearable edition.', 8800, 'necklaces', 'https://picsum.photos/seed/salade502/600/450'),
  ('aaaa0005-0000-4000-8000-000000000005', 'Tiny Hoop Earrings', 'Small enough to be tasteful, shiny enough to notice.', 4900, 'earrings', 'https://picsum.photos/seed/salade503/600/450'),
  ('aaaa0005-0000-4000-8000-000000000005', 'Brass Cuff Bracelet', 'Ages beautifully, like your excuses.', 5600, 'bracelets', 'https://picsum.photos/seed/salade504/600/450'),
  -- Thyme Machine
  ('aaaa0006-0000-4000-8000-000000000006', '1968 Field Watch', 'Serviced, ticking, slightly smug about it.', 24900, 'watches', 'https://picsum.photos/seed/salade601/600/450'),
  ('aaaa0006-0000-4000-8000-000000000006', 'Art Deco Desk Clock', 'Brass, loud tick, louder personality.', 13400, 'clocks', 'https://picsum.photos/seed/salade602/600/450'),
  ('aaaa0006-0000-4000-8000-000000000006', 'Leather Watch Roll', 'Holds three watches and your dignity.', 6200, 'accessories', 'https://picsum.photos/seed/salade603/600/450'),
  ('aaaa0006-0000-4000-8000-000000000006', 'Pocket Watch, Engraved', 'Someone''s initials. Could be yours now.', 17800, 'watches', 'https://picsum.photos/seed/salade604/600/450'),
  -- Lettuce Play
  ('aaaa0007-0000-4000-8000-000000000007', 'Salad Days: The Board Game', '2-6 players compete to build the perfect bowl.', 4400, 'boardgames', 'https://picsum.photos/seed/salade701/600/450'),
  ('aaaa0007-0000-4000-8000-000000000007', 'Metal Dice Set', 'Heavy enough to feel consequential.', 3600, 'dice', 'https://picsum.photos/seed/salade702/600/450'),
  ('aaaa0007-0000-4000-8000-000000000007', 'Card Sleeves (100)', 'Protect the cards. Nothing protects your win rate.', 900, 'accessories', 'https://picsum.photos/seed/salade703/600/450'),
  ('aaaa0007-0000-4000-8000-000000000007', 'Wooden Puzzle, 500pc', 'One piece will go missing. Tradition.', 2900, 'puzzles', 'https://picsum.photos/seed/salade704/600/450'),
  -- Peas & Quiet
  ('aaaa0008-0000-4000-8000-000000000008', 'Rainy Sunday Candle', 'Cedar, rain, and cancelled plans.', 2700, 'candles', 'https://picsum.photos/seed/salade801/600/450'),
  ('aaaa0008-0000-4000-8000-000000000008', 'Do Not Disturb Tea Tin', 'Loose-leaf chamomile blend, 80g.', 1800, 'tea', 'https://picsum.photos/seed/salade802/600/450'),
  ('aaaa0008-0000-4000-8000-000000000008', 'Weighted Eye Mask', 'Blocks light, opinions, everything.', 3300, 'sleep', 'https://picsum.photos/seed/salade803/600/450'),
  ('aaaa0008-0000-4000-8000-000000000008', 'Ceramic Incense Holder', 'Minimalist, unbothered.', 2100, 'candles', 'https://picsum.photos/seed/salade804/600/450'),
  -- Ranch Hand Tools
  ('aaaa0009-0000-4000-8000-000000000009', 'Japanese Pull Saw', 'Cuts on the pull. Life-changing, apparently.', 5400, 'woodwork', 'https://picsum.photos/seed/salade901/600/450'),
  ('aaaa0009-0000-4000-8000-000000000009', 'Canvas Tool Roll', 'For tools you own and tools you aspire to.', 3900, 'storage', 'https://picsum.photos/seed/salade902/600/450'),
  ('aaaa0009-0000-4000-8000-000000000009', 'Precision Screwdriver Kit', '32 bits, zero excuses.', 2600, 'hardware', 'https://picsum.photos/seed/salade903/600/450'),
  ('aaaa0009-0000-4000-8000-000000000009', 'Cast Iron Hand Plane', 'Restored, sharpened, ready to shave wood or egos.', 8700, 'woodwork', 'https://picsum.photos/seed/salade904/600/450'),
  -- Vinaigrette Vintage
  ('aaaa000a-0000-4000-8000-00000000000a', '70s Film Camera', 'Tested with one roll. It has opinions about light.', 11200, 'cameras', 'https://picsum.photos/seed/saladea01/600/450'),
  ('aaaa000a-0000-4000-8000-00000000000a', 'Mid-Century Table Lamp', 'Teak base, warm glow, strong lounge energy.', 9400, 'lighting', 'https://picsum.photos/seed/saladea02/600/450'),
  ('aaaa000a-0000-4000-8000-00000000000a', 'Vintage Silk Scarves (3)', 'Patterns louder than your playlist.', 4100, 'fashion', 'https://picsum.photos/seed/saladea03/600/450'),
  ('aaaa000a-0000-4000-8000-00000000000a', 'Rotary Phone, Working', 'Calls take forever. That''s the point.', 6800, 'decor', 'https://picsum.photos/seed/saladea04/600/450'),
  -- Caesar's Palate
  ('aaaa000b-0000-4000-8000-00000000000b', 'Imperial Olive Oil, 500ml', 'Single estate, peppery finish, toga optional.', 2900, 'pantry', 'https://picsum.photos/seed/saladeb01/600/450'),
  ('aaaa000b-0000-4000-8000-00000000000b', 'Aged Balsamic, 12 Years', 'Older than most startups.', 4600, 'pantry', 'https://picsum.photos/seed/saladeb02/600/450'),
  ('aaaa000b-0000-4000-8000-00000000000b', 'Sea Salt Trio', 'Flaky, smoked, and dramatic.', 2200, 'spices', 'https://picsum.photos/seed/saladeb03/600/450'),
  ('aaaa000b-0000-4000-8000-00000000000b', 'Truffle Honey Jar', 'Sweet, earthy, mildly pretentious.', 3800, 'pantry', 'https://picsum.photos/seed/saladeb04/600/450'),
  -- The Dressing Room
  ('aaaa000c-0000-4000-8000-00000000000c', 'Woven Wall Hanging', 'Handwoven wool, instant personality for blank walls.', 7200, 'walls', 'https://picsum.photos/seed/saladec01/600/450'),
  ('aaaa000c-0000-4000-8000-00000000000c', 'Linen Cushion Set', 'Two cushions, four moods.', 4800, 'textiles', 'https://picsum.photos/seed/saladec02/600/450'),
  ('aaaa000c-0000-4000-8000-00000000000c', 'Arched Floor Mirror', 'Adds light, space, and daily judgement.', 15900, 'mirrors', 'https://picsum.photos/seed/saladec03/600/450'),
  ('aaaa000c-0000-4000-8000-00000000000c', 'Terracotta Plant Pots (3)', 'For plants alive, plastic or aspirational.', 3400, 'plants', 'https://picsum.photos/seed/saladec04/600/450');

-- Put ~a third of demo products on a REAL sale: ~30% off, ending 1-6 days from now.
update products
set sale_price_cents = (price_cents * 0.7)::int,
    sale_ends_at = now() + (interval '1 day' * (1 + floor(random() * 6)::int))
                        + (interval '1 hour' * floor(random() * 12)::int)
where store_id::text like 'aaaa%'
  and random() < 0.34;

-- Sprinkle 2-4 reviews on every demo product.
insert into reviews (product_id, author_name, rating, body, created_at)
select
  p.id,
  (array['Camille','Hugo','Léa','Marco','Sofia','Nina','Jules','Emma','Théo','Alice','Rachid','Marta'])[1 + floor(random() * 12)::int],
  (array[5,5,5,4,4,4,4,3])[1 + floor(random() * 8)::int],
  (array[
    'Arrived fast and better than the photos. Would order again.',
    'Exactly as described. The packaging alone deserves a star.',
    'Bought it as a gift, kept it for myself. No regrets.',
    'Great quality for the price. Shipping to France was quick.',
    'Solid, does what it says. Nothing fancy, nothing missing.',
    'Slightly smaller than I expected, but honestly it grew on me.',
    'The kind of thing you did not know you needed. Now essential.',
    'Second purchase from this store. Consistently good.',
    'Photos do not do it justice. Lovely in person.',
    'Good, though delivery took a couple of days longer than hoped.'
  ])[1 + floor(random() * 10)::int],
  now() - (interval '1 day' * floor(random() * 90)::int)
from products p
cross join lateral generate_series(1, 2 + floor(random() * 3)::int)
where p.store_id::text like 'aaaa%';
