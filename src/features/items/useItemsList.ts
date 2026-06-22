import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Item } from '../../types/database';

const PAGE_SIZE = 20;

type State = {
  items: Item[];
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
};

export type UseItemsListResult = State & {
  refresh: () => void;
  fetchNextPage: () => void;
};

export function useItemsList(): UseItemsListResult {
  const [state, setState] = useState<State>({
    items: [],
    loading: true,
    refreshing: false,
    loadingMore: false,
    error: null,
    hasMore: true,
  });

  const inFlight = useRef(false);
  const hasMoreRef = useRef(true);
  const pageRef = useRef(0);
  // Tracks whether the initial page has been fully loaded.  Until it has,
  // fetchNextPage is a no-op — this prevents the FlatList's onEndReached
  // from firing a second request before the first one completes.
  const initialLoadDone = useRef(false);

  const fetchPage = useCallback(
    async (page: number, mode: 'initial' | 'refresh' | 'more') => {
      if (inFlight.current) {
        return;
      }
      inFlight.current = true;

      setState(prev => ({
        ...prev,
        loading: mode === 'initial',
        refreshing: mode === 'refresh',
        loadingMore: mode === 'more',
        error: null,
      }));

      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, error } = await supabase
        .from('items')
        .select('*')
        // id ascending: seed UUIDs end in 000…0001–000…0050,
        // giving Item One → Item Fifty in natural numeric order.
        .order('id', { ascending: true })
        .range(from, to);

      inFlight.current = false;

      if (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          refreshing: false,
          loadingMore: false,
          error: error.message,
        }));
        return;
      }

      const pageItems = (data ?? []) as Item[];
      const hasMore = pageItems.length === PAGE_SIZE;
      hasMoreRef.current = hasMore;

      if (mode === 'initial' || mode === 'refresh') {
        initialLoadDone.current = true;
      }

      setState(prev => ({
        items: mode === 'more' ? [...prev.items, ...pageItems] : pageItems,
        loading: false,
        refreshing: false,
        loadingMore: false,
        error: null,
        hasMore,
      }));
    },
    [],
  );

  useEffect(() => {
    pageRef.current = 0;
    hasMoreRef.current = true;
    initialLoadDone.current = false;
    fetchPage(0, 'initial');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = useCallback(() => {
    pageRef.current = 0;
    hasMoreRef.current = true;
    initialLoadDone.current = false;
    fetchPage(0, 'refresh');
  }, [fetchPage]);

  const fetchNextPage = useCallback(() => {
    // Block until the very first page has been delivered to the list.
    // Without this, FlatList's onEndReached can fire during the initial
    // render (when the list is empty / short) and cascade through all pages.
    if (!initialLoadDone.current || !hasMoreRef.current || inFlight.current) {
      return;
    }
    const nextPage = pageRef.current + 1;
    pageRef.current = nextPage;
    fetchPage(nextPage, 'more');
  }, [fetchPage]);

  return { ...state, refresh, fetchNextPage };
}
