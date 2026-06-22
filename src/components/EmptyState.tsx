import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function EmptyState({
  message = 'No items yet.',
}: {
  message?: string;
}): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🗂️</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 32,
  },
  icon: {
    fontSize: 40,
  },
  message: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
  },
});
