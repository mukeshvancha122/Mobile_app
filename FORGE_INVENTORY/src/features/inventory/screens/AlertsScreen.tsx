import React, { useCallback, useMemo } from 'react';
import { FlatList, ListRenderItem, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BellOff } from 'lucide-react-native';
import { InventoryListItem } from '../../../components/inventory/InventoryListItem';
import { INVENTORY_ITEM_LENGTH } from '../../../components/inventory/constants';
import { EmptyState, InventorySkeleton, Screen } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import { isLowStock } from '../../../utils/format';
import { AlertsStackParamList } from '../../../types/navigation';
import { useInventory } from '../hooks/InventoryContext';
import { InventoryItem } from '../types';

type Props = NativeStackScreenProps<AlertsStackParamList, 'AlertsList'>;

function keyExtractor(item: InventoryItem) {
  return item.id;
}

function getItemLayout(_: ArrayLike<InventoryItem> | null | undefined, index: number) {
  return {
    length: INVENTORY_ITEM_LENGTH,
    offset: INVENTORY_ITEM_LENGTH * index,
    index,
  };
}

export function AlertsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { items, loading, refreshing, refresh } = useInventory();
  const lowItems = useMemo(
    () =>
      items
        .filter((item) => isLowStock(item.currentStock, item.parLevel))
        .sort((a, b) => a.currentStock / Math.max(a.parLevel, 0.0001) - b.currentStock / Math.max(b.parLevel, 0.0001)),
    [items],
  );

  const openItem = useCallback(
    (id: string) => {
      navigation.navigate('ItemDetail', { itemId: id });
    },
    [navigation],
  );

  const renderItem = useCallback<ListRenderItem<InventoryItem>>(
    ({ item }) => (
      <View style={styles.itemWrap}>
        <InventoryListItem item={item} onPress={openItem} />
      </View>
    ),
    [openItem],
  );

  const renderEmpty = useCallback(
    () => (
      <EmptyState
        icon={<BellOff size={28} color={colors.textSecondary} />}
        title="All stocked"
        message="Nothing is below par right now."
      />
    ),
    [],
  );

  return (
    <Screen>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>Low stock</Text>
        <Text style={styles.copy}>
          {lowItems.length} {lowItems.length === 1 ? 'item needs' : 'items need'} attention
        </Text>
      </View>
      {loading ? (
        <InventorySkeleton />
      ) : (
        <FlatList
          data={lowItems}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          windowSize={7}
          initialNumToRender={12}
          maxToRenderPerBatch={10}
          removeClippedSubviews
          contentContainerStyle={styles.list}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: 4,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.huge,
    flexGrow: 1,
  },
  itemWrap: {
    height: INVENTORY_ITEM_LENGTH,
    paddingBottom: 8,
  },
});
