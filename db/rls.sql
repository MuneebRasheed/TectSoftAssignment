-- RLS policies for `items` (read-only) and `favorites` (owner-scoped).
-- Assumes RLS is already enabled at the project level; the ENABLE
-- statements below are included so this file is self-sufficient to run.

alter table public.items enable row level security;
alter table public.favorites enable row level security;

-- items: any authenticated user can read every row. No insert/update/delete
-- policies are defined, so those actions are denied by default — items is
-- seeded/managed outside the app.
create policy "items_select_authenticated"
on public.items
for select
to authenticated
using (true);

-- favorites: a user can only see, create, and remove their own rows.
-- There is deliberately no update policy — the app models "toggle" as an
-- insert-or-delete (see supabase/functions/toggle-favorite), not a mutable
-- boolean column, so update access is never needed.
create policy "favorites_select_own"
on public.favorites
for select
to authenticated
using (auth.uid() = user_id);

create policy "favorites_insert_own"
on public.favorites
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "favorites_delete_own"
on public.favorites
for delete
to authenticated
using (auth.uid() = user_id);
