import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PackageMinus, PackagePlus, Pencil } from 'lucide-react-native';
import { CategoryIcon } from '../../../components/inventory/CategoryIcon';
import { Badge, Button, Card, EmptyState, Screen } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import { formatCurrency, formatDate, formatStock, isLowStock } from '../../../utils/format';
import { useRole } from '../../../hooks/useRole';
import { useInventory } from '../hooks/InventoryContext';

type DetailParams = { itemId: string };

type Props = NativeStackScreenProps<{ ItemDetail: DetailParams; ItemForm: { itemId?: string }; ReceiveStock: DetailParams; LogUsage: DetailParams }, 'ItemDetail'>;

export function ItemDetailScreen({ navigation, route }: Props) {
  const { getItem } = useInventory();
  const { canManageInventory } = useRole();
  const item = getItem(route.params.itemId);

  const goEdit = useCallback(() => {
    if (item) {
      navigation.navigate('ItemForm', { itemId: item.id });
    }
  }, [item, navigation]);

  const goReceive = useCallback(() => {
    if (item) {
      navigation.navigate('ReceiveStock', { itemId: item.id });
    }
  }, [item, navigation]);

  const goUsage = useCallback(() => {
    if (item) {
      navigation.navigate('LogUsage', { itemId: item.id });
    }
  }, [item, navigation]);

  if (!item) {
    return (
      <Screen>
        <EmptyState
          icon={<PackageMinus size={28} color={colors.textSecondary} />}
          title="Item not found"
          message="This item may have been cleared from local data."
        />
      </Screen>
    );
  }

  const low = isLowStock(item.currentStock, item.parLevel);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <CategoryIcon category={item.category} size={56} />
          <View style={styles.heroText}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>{item.category}</Text>
          </View>
          {low ? <Badge label="Low stock" tone="warning" /> : <Badge label="In stock" tone="success" />}
        </View>

        <Card style={styles.stats}>
          <Stat label="Current stock" value={`${formatStock(item.currentStock)} ${item.unit}`} />
          <Stat label="Par level" value={`${formatStock(item.parLevel)} ${item.unit}`} />
          <Stat label="Unit" value={item.unit} />
          <Stat label="Cost" value={formatCurrency(item.cost)} />
          <Stat label="Barcode" value={item.barcode || '—'} />
          <Stat label="Last updated" value={formatDate(item.updatedAt)} />
        </Card>

        <View style={styles.actions}>
          {canManageInventory ? (
            <Button
              label="Edit"
              variant="secondary"
              onPress={goEdit}
              icon={<Pencil size={18} color={colors.text} />}
            />
          ) : null}
          <Button
            label="Receive Stock"
            onPress={goReceive}
            icon={<PackagePlus size={18} color={colors.white} />}
          />
          <Button
            label="Log Usage"
            variant="secondary"
            onPress={goUsage}
            icon={<PackageMinus size={18} color={colors.text} />}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.huge,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  heroText: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.title,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  stats: {
    gap: spacing.md,
  },
  stat: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  statLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  statValue: {
    ...typography.bodyMedium,
    color: colors.text,
    flexShrink: 1,
    textAlign: 'right',
  },
  actions: {
    gap: spacing.sm,
  },
});
