// Supabase Edge Function: toggle-favorite
// Deno runtime. See README.md in this folder for what this does, how to
// deploy it, and how it was tested.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type ToggleFavoriteRequestBody = {
  itemId?: unknown;
  isFavorited?: unknown;
};

type ToggleFavoriteResponse =
  | { success: true; isFavorited: boolean }
  | { success: false; error: string };

function jsonResponse(body: ToggleFavoriteResponse, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return jsonResponse({ success: false, error: 'method_not_allowed' }, 405);
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return jsonResponse({ success: false, error: 'missing_authorization_header' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ success: false, error: 'server_misconfigured' }, 500);
  }

  // Anon key + the caller's forwarded JWT, NOT the service role key. This
  // means the upsert/delete below still goes through Postgres RLS using the
  // real auth.uid() — the function can never silently bypass favorites RLS.
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    return jsonResponse({ success: false, error: 'unauthorized' }, 401);
  }
  // user_id always comes from the verified JWT, never from the request body.
  const userId = userData.user.id;

  let body: ToggleFavoriteRequestBody;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ success: false, error: 'invalid_json' }, 400);
  }

  const { itemId, isFavorited } = body;
  if (typeof itemId !== 'string' || itemId.length === 0) {
    return jsonResponse({ success: false, error: 'invalid_item_id' }, 400);
  }
  if (typeof isFavorited !== 'boolean') {
    return jsonResponse({ success: false, error: 'invalid_is_favorited' }, 400);
  }

  if (isFavorited) {
    const { error } = await supabase
      .from('favorites')
      .upsert({ user_id: userId, item_id: itemId }, { onConflict: 'user_id,item_id' });
    if (error) {
      return jsonResponse({ success: false, error: error.message }, 400);
    }
  } else {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('item_id', itemId);
    if (error) {
      return jsonResponse({ success: false, error: error.message }, 400);
    }
  }

  return jsonResponse({ success: true, isFavorited }, 200);
});
