export type ToggleFavoriteRequestResult = {
  success: boolean;
  isFavorited?: boolean;
  error?: string;
};

export type ToggleFavoriteDeps = {
  /** Applies the given favorited state to UI state. Called twice on failure: once optimistically, once to roll back. */
  onChange: (isFavorited: boolean) => void;
  /** Performs the actual network call (the edge function). Injected so this logic is testable without RN or Supabase. */
  request: (
    itemId: string,
    desiredIsFavorited: boolean,
  ) => Promise<ToggleFavoriteRequestResult>;
};

export type ToggleFavoriteOutcome = { ok: true } | { ok: false; error?: string };

/**
 * Optimistically flips the favorited state, then confirms against the server.
 * Rolls back to `currentIsFavorited` if the server call fails.
 */
export async function toggleFavorite(
  itemId: string,
  currentIsFavorited: boolean,
  deps: ToggleFavoriteDeps,
): Promise<ToggleFavoriteOutcome> {
  const desiredIsFavorited = !currentIsFavorited;
  deps.onChange(desiredIsFavorited);

  const result = await deps.request(itemId, desiredIsFavorited);

  if (!result.success) {
    deps.onChange(currentIsFavorited);
    return { ok: false, error: result.error };
  }

  return { ok: true };
}
