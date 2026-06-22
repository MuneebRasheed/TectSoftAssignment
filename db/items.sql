-- items: the product/content catalogue that is pre-seeded and read-only for
-- app users. TectSoft owns inserts/updates — the app only reads this table.

create table if not exists public.items (
  id          uuid primary key default gen_random_uuid(),
  name        text        not null,
  description text        not null default '',
  image_url   text,
  -- price in cents to avoid floating-point rounding issues
  price       integer     not null default 0 check (price >= 0),
  created_at  timestamptz not null default now()
);

-- 50 deterministic seed rows.  UUIDs follow the pattern
-- 00000000-0000-0000-0000-0000000000XX so they are easy to spot in logs.
-- Two placeholder images alternated across all rows:
--   A: https://picsum.photos/seed/itemA/400/300
--   B: https://picsum.photos/seed/itemB/400/300
insert into public.items (id, name, description, image_url, price) values
  ('00000000-0000-0000-0000-000000000001', 'Item One',          'First seeded item.',          'https://picsum.photos/seed/itemA/400/300',  999),
  ('00000000-0000-0000-0000-000000000002', 'Item Two',          'Second seeded item.',         'https://picsum.photos/seed/itemB/400/300', 1499),
  ('00000000-0000-0000-0000-000000000003', 'Item Three',        'Third seeded item.',          'https://picsum.photos/seed/itemA/400/300',  799),
  ('00000000-0000-0000-0000-000000000004', 'Item Four',         'Fourth seeded item.',         'https://picsum.photos/seed/itemB/400/300', 2499),
  ('00000000-0000-0000-0000-000000000005', 'Item Five',         'Fifth seeded item.',          'https://picsum.photos/seed/itemA/400/300', 1999),
  ('00000000-0000-0000-0000-000000000006', 'Item Six',          'Sixth seeded item.',          'https://picsum.photos/seed/itemB/400/300',  599),
  ('00000000-0000-0000-0000-000000000007', 'Item Seven',        'Seventh seeded item.',        'https://picsum.photos/seed/itemA/400/300', 3499),
  ('00000000-0000-0000-0000-000000000008', 'Item Eight',        'Eighth seeded item.',         'https://picsum.photos/seed/itemB/400/300',  899),
  ('00000000-0000-0000-0000-000000000009', 'Item Nine',         'Ninth seeded item.',          'https://picsum.photos/seed/itemA/400/300', 1299),
  ('00000000-0000-0000-0000-000000000010', 'Item Ten',          'Tenth seeded item.',          'https://picsum.photos/seed/itemB/400/300', 4999),
  ('00000000-0000-0000-0000-000000000011', 'Item Eleven',       'Eleventh seeded item.',       'https://picsum.photos/seed/itemA/400/300', 1099),
  ('00000000-0000-0000-0000-000000000012', 'Item Twelve',       'Twelfth seeded item.',        'https://picsum.photos/seed/itemB/400/300', 2199),
  ('00000000-0000-0000-0000-000000000013', 'Item Thirteen',     'Thirteenth seeded item.',     'https://picsum.photos/seed/itemA/400/300',  649),
  ('00000000-0000-0000-0000-000000000014', 'Item Fourteen',     'Fourteenth seeded item.',     'https://picsum.photos/seed/itemB/400/300', 3299),
  ('00000000-0000-0000-0000-000000000015', 'Item Fifteen',      'Fifteenth seeded item.',      'https://picsum.photos/seed/itemA/400/300', 1749),
  ('00000000-0000-0000-0000-000000000016', 'Item Sixteen',      'Sixteenth seeded item.',      'https://picsum.photos/seed/itemB/400/300',  449),
  ('00000000-0000-0000-0000-000000000017', 'Item Seventeen',    'Seventeenth seeded item.',    'https://picsum.photos/seed/itemA/400/300', 5499),
  ('00000000-0000-0000-0000-000000000018', 'Item Eighteen',     'Eighteenth seeded item.',     'https://picsum.photos/seed/itemB/400/300',  999),
  ('00000000-0000-0000-0000-000000000019', 'Item Nineteen',     'Nineteenth seeded item.',     'https://picsum.photos/seed/itemA/400/300', 2799),
  ('00000000-0000-0000-0000-000000000020', 'Item Twenty',       'Twentieth seeded item.',      'https://picsum.photos/seed/itemB/400/300', 1599),
  ('00000000-0000-0000-0000-000000000021', 'Item Twenty-One',   'Twenty-first seeded item.',   'https://picsum.photos/seed/itemA/400/300',  349),
  ('00000000-0000-0000-0000-000000000022', 'Item Twenty-Two',   'Twenty-second seeded item.',  'https://picsum.photos/seed/itemB/400/300', 6999),
  ('00000000-0000-0000-0000-000000000023', 'Item Twenty-Three', 'Twenty-third seeded item.',   'https://picsum.photos/seed/itemA/400/300', 1199),
  ('00000000-0000-0000-0000-000000000024', 'Item Twenty-Four',  'Twenty-fourth seeded item.',  'https://picsum.photos/seed/itemB/400/300', 3899),
  ('00000000-0000-0000-0000-000000000025', 'Item Twenty-Five',  'Twenty-fifth seeded item.',   'https://picsum.photos/seed/itemA/400/300', 2299),
  ('00000000-0000-0000-0000-000000000026', 'Item Twenty-Six',   'Twenty-sixth seeded item.',   'https://picsum.photos/seed/itemB/400/300',  749),
  ('00000000-0000-0000-0000-000000000027', 'Item Twenty-Seven', 'Twenty-seventh seeded item.', 'https://picsum.photos/seed/itemA/400/300', 4199),
  ('00000000-0000-0000-0000-000000000028', 'Item Twenty-Eight', 'Twenty-eighth seeded item.',  'https://picsum.photos/seed/itemB/400/300',  899),
  ('00000000-0000-0000-0000-000000000029', 'Item Twenty-Nine',  'Twenty-ninth seeded item.',   'https://picsum.photos/seed/itemA/400/300', 1849),
  ('00000000-0000-0000-0000-000000000030', 'Item Thirty',       'Thirtieth seeded item.',      'https://picsum.photos/seed/itemB/400/300', 2699),
  ('00000000-0000-0000-0000-000000000031', 'Item Thirty-One',   'Thirty-first seeded item.',   'https://picsum.photos/seed/itemA/400/300',  549),
  ('00000000-0000-0000-0000-000000000032', 'Item Thirty-Two',   'Thirty-second seeded item.',  'https://picsum.photos/seed/itemB/400/300', 7499),
  ('00000000-0000-0000-0000-000000000033', 'Item Thirty-Three', 'Thirty-third seeded item.',   'https://picsum.photos/seed/itemA/400/300', 1399),
  ('00000000-0000-0000-0000-000000000034', 'Item Thirty-Four',  'Thirty-fourth seeded item.',  'https://picsum.photos/seed/itemB/400/300', 3099),
  ('00000000-0000-0000-0000-000000000035', 'Item Thirty-Five',  'Thirty-fifth seeded item.',   'https://picsum.photos/seed/itemA/400/300', 2099),
  ('00000000-0000-0000-0000-000000000036', 'Item Thirty-Six',   'Thirty-sixth seeded item.',   'https://picsum.photos/seed/itemB/400/300',  699),
  ('00000000-0000-0000-0000-000000000037', 'Item Thirty-Seven', 'Thirty-seventh seeded item.', 'https://picsum.photos/seed/itemA/400/300', 4599),
  ('00000000-0000-0000-0000-000000000038', 'Item Thirty-Eight', 'Thirty-eighth seeded item.',  'https://picsum.photos/seed/itemB/400/300',  799),
  ('00000000-0000-0000-0000-000000000039', 'Item Thirty-Nine',  'Thirty-ninth seeded item.',   'https://picsum.photos/seed/itemA/400/300', 1949),
  ('00000000-0000-0000-0000-000000000040', 'Item Forty',        'Fortieth seeded item.',       'https://picsum.photos/seed/itemB/400/300', 2899),
  ('00000000-0000-0000-0000-000000000041', 'Item Forty-One',    'Forty-first seeded item.',    'https://picsum.photos/seed/itemA/400/300',  499),
  ('00000000-0000-0000-0000-000000000042', 'Item Forty-Two',    'Forty-second seeded item.',   'https://picsum.photos/seed/itemB/400/300', 8499),
  ('00000000-0000-0000-0000-000000000043', 'Item Forty-Three',  'Forty-third seeded item.',    'https://picsum.photos/seed/itemA/400/300', 1599),
  ('00000000-0000-0000-0000-000000000044', 'Item Forty-Four',   'Forty-fourth seeded item.',   'https://picsum.photos/seed/itemB/400/300', 3299),
  ('00000000-0000-0000-0000-000000000045', 'Item Forty-Five',   'Forty-fifth seeded item.',    'https://picsum.photos/seed/itemA/400/300', 2199),
  ('00000000-0000-0000-0000-000000000046', 'Item Forty-Six',    'Forty-sixth seeded item.',    'https://picsum.photos/seed/itemB/400/300',  849),
  ('00000000-0000-0000-0000-000000000047', 'Item Forty-Seven',  'Forty-seventh seeded item.',  'https://picsum.photos/seed/itemA/400/300', 4899),
  ('00000000-0000-0000-0000-000000000048', 'Item Forty-Eight',  'Forty-eighth seeded item.',   'https://picsum.photos/seed/itemB/400/300',  699),
  ('00000000-0000-0000-0000-000000000049', 'Item Forty-Nine',   'Forty-ninth seeded item.',    'https://picsum.photos/seed/itemA/400/300', 2049),
  ('00000000-0000-0000-0000-000000000050', 'Item Fifty',        'Fiftieth seeded item.',       'https://picsum.photos/seed/itemB/400/300', 3199)
on conflict (id) do nothing;
