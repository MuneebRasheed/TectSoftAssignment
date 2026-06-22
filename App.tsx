/**
 * @format
 */

import React, { useEffect, useRef } from 'react';
import { Linking } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/app/RootNavigator';
import { LoadingState } from './src/components/LoadingState';
import { AuthProvider, useAuth } from './src/features/auth/AuthProvider';
import { parseItemIdFromUrl } from './src/navigation/linking';
import { navigationRef } from './src/navigation/navigationRef';
import { SignInScreen } from './src/screens/SignInScreen';

function AppContent(): React.JSX.Element {
  const { session, initializing } = useAuth();
  const pendingItemIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Cold-start deep links while already authenticated are handled by
    // RootNavigator's own `linking` config. This listener only covers the
    // edge case of a deep link tapped while the app is in the foreground
    // and the user is signed out (no NavigationContainer mounted yet) —
    // we stash the target id and consume it once RootNavigator mounts.
    if (session) {
      return;
    }
    const subscription = Linking.addEventListener('url', ({ url }) => {
      const itemId = parseItemIdFromUrl(url);
      if (itemId) {
        pendingItemIdRef.current = itemId;
      }
    });
    return () => subscription.remove();
  }, [session]);

  const handleNavigatorReady = () => {
    if (pendingItemIdRef.current && navigationRef.isReady()) {
      navigationRef.navigate('ItemDetail', {
        itemId: pendingItemIdRef.current,
      });
      pendingItemIdRef.current = null;
    }
  };

  if (initializing) {
    return <LoadingState label="Loading…" />;
  }

  if (!session) {
    return <SignInScreen />;
  }

  return <RootNavigator onReady={handleNavigatorReady} />;
}

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
