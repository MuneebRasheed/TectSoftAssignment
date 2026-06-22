import { supabase } from '../../lib/supabase';
import type { ToggleFavoriteRequestResult } from './toggleFavorite';

/**
 * The only path that mutates `favorites`. Writes go through the edge
 * function so the server (never the client) derives user_id from the JWT.
 */
export async function requestToggleFavorite(
  itemId: string,
  desiredIsFavorited: boolean,
): Promise<ToggleFavoriteRequestResult> {
  const { data, error } = await supabase.functions.invoke<ToggleFavoriteRequestResult>(
    'toggle-favorite',
    { body: { itemId, isFavorited: desiredIsFavorited } },
  );

  if (error) {
    return { success: false, error: error.message };
  }

  if (!data) {
    return { success: false, error: 'Empty response from server' };
  }

  return data;
}

export async function fetchIsFavorited(itemId: string): Promise<boolean> {
  // RLS scopes this select to the caller's own rows, so no need to filter by user_id here.
  const { data, error } = await supabase
    .from('favorites')
    .select('id')
    .eq('item_id', itemId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data !== null;
}
