# TectSoft Technical Assessment — Part 1

Bare React Native CLI app (iOS): email/password auth, a paginated items
list, an item detail screen with an optimistic favorite toggle that writes
through a Supabase Edge Function, deep linking, and "continue where you
left off."

**Loom walkthrough:** _add link here before submitting_.

## Folder structure

```
src/
  app/RootNavigator.tsx        Auth-gated navigator, owns the deep-link `linking` config
  navigation/                  Route types, linking config, parseItemIdFromUrl(), navigationRef
  screens/                     SignInScreen, ItemsListScreen, ItemDetailScreen
  components/                  LoadingState / EmptyState / ErrorState — distinct, not all "loading…"
  features/
    auth/                      AuthProvider — session context, persisted via Supabase + AsyncStorage
    items/                     useItemsList — range-based pagination (page size 20)
    favorites/                 toggleFavorite (pure, unit-tested) + favoritesApi (edge fn client)
    continueWhereLeftOff/      AsyncStorage helpers for the last-viewed item id
  lib/supabase.ts              Supabase client (AsyncStorage-backed session persistence)
  types/                       Item/Favorite row types, @env module declaration
supabase/functions/toggle-favorite/   Edge function + its own README
db/schema.sql                 favorites table
db/rls.sql                    RLS policies for items + favorites
__tests__/toggleFavorite.test.ts   the one required unit test
```

The split is by feature (`auth` / `items` / `favorites` / `continueWhereLeftOff`),
not generator-default flat `components/`+`screens/`, so each functional
requirement in the assessment maps to one folder.

## Setup

```bash
npm install
cp .env.example .env   # fill in SUPABASE_URL and SUPABASE_ANON_KEY
bundle install
cd ios && bundle exec pod install && cd ..
npx react-native run-ios
```

## Env vars

Loaded via `react-native-dotenv` (babel plugin, `@env` import) from a
git-ignored `.env` file — see `.env.example`:

| Variable            | Description                              |
| ------------------- | ----------------------------------------- |
| `SUPABASE_URL`      | Project URL provided for the assessment   |
| `SUPABASE_ANON_KEY` | Anon/public key provided for the assessment |

## Database

Run, in order, against the provided Supabase project (SQL editor or CLI):

```bash
psql "$DATABASE_URL" -f db/schema.sql
psql "$DATABASE_URL" -f db/rls.sql
```

(or paste both into the Supabase SQL editor). `schema.sql` only creates
`favorites` — `items` is pre-seeded. The `item_id` column type in
`favorites` is currently `uuid`; adjust it if the real `items.id` column
turns out to be a different type (see inline comment in `schema.sql`).

### RLS reasoning

`items` gets a single `select`-for-`authenticated` policy with no
insert/update/delete policy at all — it's read-only from the client's
perspective, and Postgres denies any action with no matching policy by
default, so that's enough to make it immutable without an explicit "deny"
rule. `favorites` gets `select`/`insert`/`delete` policies, each scoped to
`auth.uid() = user_id`, so a user can only ever see or modify their own
favorites — and no `update` policy, because the app never updates a
favorite row in place; it's modeled as insert-to-add / delete-to-remove
(see the edge function), so an update policy would just be unused attack
surface. The edge function itself still goes through these same policies
(it uses the anon key + the caller's forwarded JWT, not the service role
key) — so even a bug in the function's handler code can't bypass RLS and
write to another user's favorites.

## Edge function

See `supabase/functions/toggle-favorite/README.md` for what it does, how
to deploy it (`supabase functions deploy toggle-favorite`), and how it was
tested (curl + the app's own rollback demo).

## Deep linking

Scheme: `tectsoft-rn://item/<id>`.

With the app installed on the simulator (cold or warm):

```bash
xcrun simctl openurl booted "tectsoft-rn://item/<item-uuid>"
```

If the app is fully killed first, this exercises the cold-start path,
which is handled by React Navigation's own `linking` config in
`src/app/RootNavigator.tsx` (it still resolves the launch URL correctly
even if `RootNavigator` mounts after a delay, e.g. behind a sign-in
screen). A foreground deep link tapped while signed out is additionally
caught by a small fallback listener in `App.tsx` and replayed once the
user signs in.

## Testing

```bash
npx jest
npx tsc --noEmit
```

The one required unit test (`__tests__/toggleFavorite.test.ts`) covers the
optimistic favorite-toggle logic in
`src/features/favorites/toggleFavorite.ts`: it mocks the injected network
call and asserts the optimistic update fires immediately, and that a
failed request rolls the UI state back to what it was before — no React
Native or Supabase imports in the test itself.

To see the rollback live in the app: open an item, turn off the
simulator's network (or temporarily point `SUPABASE_URL` at an
unreachable host), tap "Favorite" — it flips immediately, then reverts
when the request fails.

## AI-use disclosure

See `ANSWERS.md` (Part 3 of the assessment also covers this on camera).

## Known gaps

See `KNOWN_GAPS.md` if present.
