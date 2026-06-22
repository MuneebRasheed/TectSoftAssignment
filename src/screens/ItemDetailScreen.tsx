import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { setLastViewedItemId } from '../features/continueWhereLeftOff/lastViewedItem';
import { fetchIsFavorited, requestToggleFavorite } from '../features/favorites/favoritesApi';
import { toggleFavorite } from '../features/favorites/toggleFavorite';
import { supabase } from '../lib/supabase';
import type { ItemDetailScreenProps } from '../navigation/types';
import type { Item } from '../types/database';

export function ItemDetailScreen({
  route,
}: ItemDetailScreenProps): React.JSX.Element {
  const { itemId } = route.params;
  const [item, setItem] = useState<Item | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    const [itemResult, favorited] = await Promise.all([
      supabase.from('items').select('*').eq('id', itemId).single(),
      fetchIsFavorited(itemId).catch(() => false),
    ]);

    if (itemResult.error) {
      setError(itemResult.error.message);
      setLoading(false);
      return;
    }

    setItem(itemResult.data as Item);
    setIsFavorited(favorited);
    setLoading(false);
  }, [itemId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setLastViewedItemId(itemId);
  }, [itemId]);

  const onToggleFavorite = async () => {
    setToggleError(null);
    const outcome = await toggleFavorite(itemId, isFavorited, {
      onChange: setIsFavorited,
      request: requestToggleFavorite,
    });
    if (!outcome.ok) {
      setToggleError(outcome.error ?? 'Could not update favorite. Try again.');
    }
  };

  if (loading) {
    return <LoadingState label="Loading item…" />;
  }

  if (error || !item) {
    return <ErrorState message={error ?? 'Item not found.'} onRetry={load} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {item.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.image} />
                // <Image source={{ uri: item.image_url }} style={styles.image} />

      ) : null}
      <Text style={styles.title}>{item.title}</Text>
      {item.description ? (
        <Text style={styles.description}>{item.description}</Text>
      ) : null}

      <TouchableOpacity
        style={[styles.favoriteButton, isFavorited && styles.favoriteButtonActive]}
        onPress={onToggleFavorite}
      >
        <Text
          style={[
            styles.favoriteButtonText,
            isFavorited && styles.favoriteButtonTextActive,
          ]}
        >
          {isFavorited ? '★ Favorited' : '☆ Favorite'}
        </Text>
      </TouchableOpacity>

      {toggleError ? <Text style={styles.toggleError}>{toggleError}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    marginBottom: 20,
  },
  favoriteButton: {
    borderWidth: 1,
    borderColor: '#1d4ed8',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  favoriteButtonActive: {
    backgroundColor: '#1d4ed8',
  },
  favoriteButtonText: {
    color: '#1d4ed8',
    fontWeight: '600',
    fontSize: 16,
  },
  favoriteButtonTextActive: {
    color: '#fff',
  },
  toggleError: {
    color: '#b00020',
    marginTop: 10,
    textAlign: 'center',
  },
});
