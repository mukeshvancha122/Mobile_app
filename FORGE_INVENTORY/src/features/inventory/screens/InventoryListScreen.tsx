import React, { useCallback, useState } from 'react';
import { FlatList, ListRenderItem, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FileSpreadsheet, PackageOpen, Plus } from 'lucide-react-native';
import { InventoryListItem } from '../../../components/inventory/InventoryListItem';
import { SearchBar } from '../../../components/inventory/SearchBar';
import { INVENTORY_ITEM_LENGTH } from '../../../components/inventory/constants';
import { EmptyState, FAB, IconButton, InventorySkeleton, Screen } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import { InventoryStackParamList } from '../../../types/navigation';
import { FilterChips } from '../components/FilterChips';
import { useRole } from '../../../hooks/useRole';
import { useInventory } from '../hooks/InventoryContext';
import { useInventoryFilters } from '../hooks/useInventoryFilters';
import { InventoryItem, StockFilter } from '../types';

type Props = NativeStackScreenProps<InventoryStackParamList, 'InventoryList'>;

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

export function InventoryListScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { items, loading, refreshing, refresh } = useInventory();
  const { canManageInventory } = useRole();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StockFilter>('all');
  const [category, setCategory] = useState<string | null>(null);
  const visible = useInventoryFilters(items, query, filter, category);

  const openItem = useCallback(
    (id: string) => {
      navigation.navigate('ItemDetail', { itemId: id });
    },
    [navigation],
  );

  const openAdd = useCallback(() => {
    navigation.navigate('ItemForm', {});
  }, [navigation]);

  const openImport = useCallback(() => {
    navigation.navigate('ExcelImport');
  }, [navigation]);

  const renderItem = useCallback<ListRenderItem<InventoryItem>>(
    ({ item }) => (
      <View style={styles.itemWrap}>
        <InventoryListItem item={item} onPress={openItem} />
      </View>
    ),
    [openItem],
  );

  const renderEmpty = useCallback(() => {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={<PackageOpen size={28} color={colors.textSecondary} />}
          title="No items yet"
          message={
            canManageInventory
              ? 'Add your first item or import a spreadsheet to get started.'
              : 'An owner has not added inventory yet.'
          }
          actionLabel={canManageInventory ? 'Add item' : undefined}
          onAction={canManageInventory ? openAdd : undefined}
          actionIcon={canManageInventory ? <Plus size={18} color={colors.white} /> : undefined}
        />
      );
    }
    return (
      <EmptyState
        icon={<PackageOpen size={28} color={colors.textSecondary} />}
        title="No matches"
        message="Try a different search or filter."
      />
    );
  }, [canManageInventory, items.length, openAdd]);

  return (
    <Screen>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.kicker}>Forge Ops</Text>
            <Text style={styles.title}>Inventory</Text>
          </View>
          {canManageInventory ? (
            <IconButton onPress={openImport} accessibilityLabel="Import Excel">
              <FileSpreadsheet size={20} color={colors.accent} />
            </IconButton>
          ) : null}
        </View>
        <SearchBar value={query} onChangeText={setQuery} />
        <FilterChips
          filter={filter}
          category={category}
          onFilterChange={setFilter}
          onCategoryChange={setCategory}
        />
      </View>
      {loading ? (
        <InventorySkeleton />
      ) : (
        <FlatList
          data={visible}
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
      {canManageInventory ? <FAB onPress={openAdd} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 108,
    flexGrow: 1,
  },
  itemWrap: {
    height: INVENTORY_ITEM_LENGTH,
    paddingBottom: 8,
  },
});
