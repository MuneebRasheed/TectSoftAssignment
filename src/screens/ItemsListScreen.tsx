import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { useAuth } from '../features/auth/AuthProvider';
import { getLastViewedItemId } from '../features/continueWhereLeftOff/lastViewedItem';
import { useItemsList } from '../features/items/useItemsList';
import type { ItemsListScreenProps } from '../navigation/types';
import type { Item } from '../types/database';

/** Converts a price in cents to a display string, e.g. 999 → "$9.99" */
function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function ItemsListScreen({
  navigation,
}: ItemsListScreenProps): React.JSX.Element {
  const { signOut } = useAuth();
  const {
    items,
    loading,
    refreshing,
    loadingMore,
    error,
    refresh,
    fetchNextPage,
  } = useItemsList();
  const [continueItemId, setContinueItemId] = useState<string | null>(null);

  useEffect(() => {
    // Read once on mount — the banner reflects what was last viewed when
    // the app (re)launched into this screen.
    getLastViewedItemId().then(setContinueItemId);
  }, []);

  // Full-screen loading state — only shown on the very first fetch.
  if (loading) {
    return <LoadingState label="Loading items…" />;
  }

  // Full-screen error state — only shown when the initial load fails.
  if (error && items.length === 0) {
    return <ErrorState message={error} onRetry={refresh} />;
  }

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>Items</Text>
        <TouchableOpacity onPress={signOut} accessibilityRole="button">
          <Text style={styles.signOut}>Sign out</Text>
        </TouchableOpacity>
      </View>

      {/* ── "Continue where you left off" banner ── */}
      {continueItemId ? (
        <TouchableOpacity
          style={styles.continueBanner}
          onPress={() =>
            navigation.navigate('ItemDetail', { itemId: continueItemId })
          }
          accessibilityRole="button"
        >
          <Text style={styles.continueText}>
            Continue where you left off →
          </Text>
        </TouchableOpacity>
      ) : null}

      {/* ── Inline error banner (shown when a page-load fails after initial) ── */}
      {error && items.length > 0 ? (
        <View style={styles.inlineError}>
          <Text style={styles.inlineErrorText}>⚠️ {error}</Text>
          <TouchableOpacity onPress={refresh}>
            <Text style={styles.inlineErrorRetry}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={items}
        keyExtractor={(item: Item) => item.id}
        // Render only what fits on screen initially — avoids the list being
        // "too short" which would fire onEndReached on the very first render.
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              navigation.navigate('ItemDetail', { itemId: item.id })
            }
            accessibilityRole="button"
          >
            <View style={styles.rowContent}>
              <Text style={styles.rowTitle}>{item.name}</Text>
              {item.description ? (
                <Text style={styles.rowSubtitle} numberOfLines={1}>
                  {item.description}
                </Text>
              ) : null}
            </View>
            <Text style={styles.rowPrice}>{formatPrice(item.price)}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <EmptyState message="No items yet. Pull down to refresh." />
        }
        refreshing={refreshing}
        onRefresh={refresh}
        // Low threshold: only trigger when the user is within 10% of the
        // bottom — avoids premature fires on short screens.
        onEndReachedThreshold={0.1}
        onEndReached={fetchNextPage}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footer}>
              <ActivityIndicator size="small" color="#1d4ed8" />
              <Text style={styles.footerText}>Loading more…</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // ── Header ──────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  signOut: {
    color: '#1d4ed8',
    fontSize: 15,
  },

  // ── Continue banner ─────────────────────────────────────────
  continueBanner: {
    backgroundColor: '#eef2ff',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  continueText: {
    color: '#1d4ed8',
    fontWeight: '600',
  },

  // ── Inline error banner ─────────────────────────────────────
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff1f2',
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecdd3',
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 13,
    color: '#be123c',
  },
  inlineErrorRetry: {
    marginLeft: 12,
    fontSize: 13,
    fontWeight: '600',
    color: '#be123c',
  },

  // ── List rows ────────────────────────────────────────────────
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  rowContent: {
    flex: 1,
    marginRight: 12,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  rowSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  rowPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1d4ed8',
  },

  // ── Footer spinner ───────────────────────────────────────────
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 18,
  },
  footerText: {
    fontSize: 13,
    color: '#6b7280',
  },
});
