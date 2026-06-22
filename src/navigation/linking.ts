import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from './types';

export const DEEP_LINK_SCHEME = 'tectsoft-rn://';

/**
 * Pure helper so the parsing logic is independently testable/reasoned-about
 * without needing a mounted NavigationContainer (used for the signed-out
 * cold-start path, where the authenticated stack isn't mounted yet).
 */
export function parseItemIdFromUrl(url: string): string | null {
  const match = url.match(/^tectsoft-rn:\/\/item\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [DEEP_LINK_SCHEME],
  config: {
    screens: {
      ItemsList: 'list',
      ItemDetail: 'item/:itemId',
    },
  },
};
