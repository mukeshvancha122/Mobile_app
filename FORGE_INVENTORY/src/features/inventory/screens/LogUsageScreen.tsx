import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PackageMinus } from 'lucide-react-native';
import { Button, EmptyState, Input, Screen, useToast } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import { formatStock, parseNumber } from '../../../utils/format';
import { useInventory } from '../hooks/InventoryContext';

type Props = NativeStackScreenProps<{ LogUsage: { itemId: string } }, 'LogUsage'>;

export function LogUsageScreen({ navigation, route }: Props) {
  const { getItem, logUsage } = useInventory();
  const { showToast } = useToast();
  const item = getItem(route.params.itemId);
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const onConfirm = useCallback(async () => {
    if (!item) {
      return;
    }
    const parsed = parseNumber(quantity);
    if (parsed == null || parsed <= 0) {
      setError('Enter a quantity greater than 0');
      return;
    }
    if (parsed > item.currentStock) {
      setError(`Only ${formatStock(item.currentStock)} ${item.unit} available`);
      return;
    }
    setSaving(true);
    try {
      await logUsage(item.id, parsed);
      showToast(`Logged ${formatStock(parsed)} ${item.unit}`);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  }, [item, logUsage, navigation, quantity, showToast]);

  if (!item) {
    return (
      <Screen>
        <EmptyState
          icon={<PackageMinus size={28} color={colors.textSecondary} />}
          title="Item not found"
          message="Go back and choose an item to log usage."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.meta}>
            Available · {formatStock(item.currentStock)} {item.unit}
          </Text>
          <Input
            label="Quantity used"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="decimal-pad"
            placeholder="0"
            error={error}
            hint="Stock will be reduced after you confirm"
          />
          <Button
            label="Confirm usage"
            onPress={onConfirm}
            loading={saving}
            icon={<PackageMinus size={18} color={colors.white} />}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.huge,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  meta: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: -spacing.sm,
  },
});
