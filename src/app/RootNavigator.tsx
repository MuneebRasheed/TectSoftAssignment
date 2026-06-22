import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { linking } from '../navigation/linking';
import { navigationRef } from '../navigation/navigationRef';
import type { RootStackParamList } from '../navigation/types';
import { ItemDetailScreen } from '../screens/ItemDetailScreen';
import { ItemsListScreen } from '../screens/ItemsListScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * `linking` is attached here so cold-start deep links resolve correctly even
 * when this container mounts late (e.g. after the user signs in) — RN's
 * Linking.getInitialURL() keeps returning the launch URL for the life of the
 * process, not just on the very first call.
 */
export function RootNavigator({
  onReady,
}: {
  onReady?: () => void;
}): React.JSX.Element {
  return (
    <NavigationContainer ref={navigationRef} linking={linking} onReady={onReady}>
      <Stack.Navigator>
        <Stack.Screen
          name="ItemsList"
          component={ItemsListScreen}
          options={{ title: 'Items' }}
        />
        <Stack.Screen
          name="ItemDetail"
          component={ItemDetailScreen}
          options={{ title: 'Item' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
