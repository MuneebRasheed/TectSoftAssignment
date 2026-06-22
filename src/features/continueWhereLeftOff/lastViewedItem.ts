import AsyncStorage from '@react-native-async-storage/async-storage';

const LAST_VIEWED_ITEM_KEY = 'tectsoft:lastViewedItemId';

export async function getLastViewedItemId(): Promise<string | null> {
  return AsyncStorage.getItem(LAST_VIEWED_ITEM_KEY);
}

export async function setLastViewedItemId(itemId: string): Promise<void> {
  await AsyncStorage.setItem(LAST_VIEWED_ITEM_KEY, itemId);
}
