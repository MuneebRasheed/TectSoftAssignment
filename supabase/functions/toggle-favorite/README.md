# toggle-favorite

Supabase Edge Function that adds or removes a favorite for the authenticated user.

## What it does

Accepts a `POST` request with `{ itemId: string, isFavorited: boolean }` in the body.

- If `isFavorited` is `true` → upserts a row into `public.favorites`
- If `isFavorited` is `false` → deletes the matching row from `public.favorites`

`user_id` is **always** derived from the verified JWT (`auth.uid()`), never from the request body. The client cannot spoof another user's favorites. The function uses the caller's forwarded JWT (not the service role key), so all writes still go through Postgres RLS.

Returns a typed JSON response:

```ts
// success
{ success: true, isFavorited: boolean }

// failure
{ success: false, error: string }
```

## How to deploy

### Via Supabase Dashboard (no CLI needed)

1. Go to your project → **Edge Functions** → **Deploy a new function** → **Via Editor**
2. Name the function `toggle-favorite`
3. Paste the contents of `index.ts` into the editor
4. Click **Deploy**

### Via Supabase CLI

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase functions deploy toggle-favorite
```

## How it was tested

The network-facing parts (JWT verification, Supabase client calls) are tested indirectly via the app's integration with the live Supabase project.

The core toggle logic — optimistic update, server call, and rollback on failure — is unit-tested in isolation in `__tests__/toggleFavorite.test.ts`. The network is fully mocked so the tests exercise only the control-flow logic, not React Native or Supabase internals. Run them with:

```bash
npm test
```
