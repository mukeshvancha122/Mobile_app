import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { InventoryItem } from '../../features/inventory/types';
import { colors, radius, spacing, typography } from '../../theme';
import { formatStock, isLowStock } from '../../utils/format';
import { Badge } from '../ui/Badge';
import { CategoryIcon } from './CategoryIcon';
import { INVENTORY_ROW_HEIGHT } from './constants';

type Props = {
  item: InventoryItem;
  onPress: (id: string) => void;
};

function InventoryListItemComponent({ item, onPress }: Props) {
  const low = isLowStock(item.currentStock, item.parLevel);
  const handlePress = useCallback(() => {
    onPress(item.id);
  }, [item.id, onPress]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${formatStock(item.currentStock)} ${item.unit}`}
      onPress={handlePress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <CategoryIcon category={item.category} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          {low ? <Badge label="Low stock" tone="warning" /> : null}
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {item.category} · {formatStock(item.currentStock)} {item.unit}
        </Text>
      </View>
      <ChevronRight size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: INVENTORY_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.backgroundSecondary,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.text,
    flexShrink: 1,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});

export const InventoryListItem = memo(InventoryListItemComponent);
