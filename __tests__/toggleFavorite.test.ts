/**
 * Tests the optimistic-update/rollback logic in
 * src/features/favorites/toggleFavorite.ts. The network call is mocked —
 * this exercises our control flow, not React Native or Supabase.
 */
import { toggleFavorite } from '../src/features/favorites/toggleFavorite';

describe('toggleFavorite', () => {
  it('applies the optimistic state before the request resolves', async () => {
    const onChange = jest.fn();
    let resolveRequest: (value: { success: boolean }) => void;
    const request = jest.fn(
      () =>
        new Promise<{ success: boolean }>(resolve => {
          resolveRequest = resolve;
        }),
    );

    const promise = toggleFavorite('item-1', false, { onChange, request });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);

    resolveRequest!({ success: true });
    await promise;
  });

  it('calls the request with the item id and the desired (optimistic) state', async () => {
    const onChange = jest.fn();
    const request = jest.fn().mockResolvedValue({ success: true, isFavorited: true });

    await toggleFavorite('item-42', false, { onChange, request });

    expect(request).toHaveBeenCalledWith('item-42', true);
  });

  it('does not roll back when the request succeeds', async () => {
    const onChange = jest.fn();
    const request = jest.fn().mockResolvedValue({ success: true, isFavorited: true });

    const outcome = await toggleFavorite('item-1', false, { onChange, request });

    expect(outcome).toEqual({ ok: true });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('rolls back to the original state when the request fails', async () => {
    const onChange = jest.fn();
    const request = jest.fn().mockResolvedValue({
      success: false,
      error: 'network error',
    });

    const outcome = await toggleFavorite('item-1', false, { onChange, request });

    expect(outcome).toEqual({ ok: false, error: 'network error' });
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenNthCalledWith(1, true); // optimistic
    expect(onChange).toHaveBeenNthCalledWith(2, false); // rollback to original
  });

  it('toggles from favorited to unfavorited and rolls back correctly on failure', async () => {
    const onChange = jest.fn();
    const request = jest.fn().mockResolvedValue({ success: false, error: 'server error' });

    await toggleFavorite('item-7', true, { onChange, request });

    expect(request).toHaveBeenCalledWith('item-7', false);
    expect(onChange).toHaveBeenNthCalledWith(1, false); // optimistic
    expect(onChange).toHaveBeenNthCalledWith(2, true); // rollback to original
  });
});
