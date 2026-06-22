import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  ItemsList: undefined;
  ItemDetail: { itemId: string };
};

export type ItemsListScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ItemsList'
>;

export type ItemDetailScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ItemDetail'
>;
