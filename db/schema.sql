-- favorites: one row per (user, item) the user has favorited.
-- `items` itself is pre-seeded by TectSoft for this assessment and is not
-- created here.
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Adjust this type to match the real `items.id` column once the seeded
  -- project schema is confirmed (assumed uuid here; change to bigint/int8
  -- if items.id is a serial/identity column instead).
  item_id uuid not null references public.items (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- One favorite row per user per item — makes the edge function's
  -- upsert (add) / delete (remove) idempotent without a read-then-write
  -- race, and gives Postgres a single index to enforce "favorited or not".
  constraint favorites_user_item_unique unique (user_id, item_id)
);

create index if not exists favorites_user_id_idx on public.favorites (user_id);
create index if not exists favorites_item_id_idx on public.favorites (item_id);
