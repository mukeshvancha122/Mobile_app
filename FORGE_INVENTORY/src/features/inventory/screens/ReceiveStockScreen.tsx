import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Camera, PackagePlus } from 'lucide-react-native';
import { Button, Card, EmptyState, Input, Screen, useToast } from '../../../components/ui';
import { colors, radius, spacing, typography } from '../../../theme';
import { formatStock, parseNumber } from '../../../utils/format';
import { useInventory } from '../hooks/InventoryContext';

type Props = NativeStackScreenProps<{ ReceiveStock: { itemId: string } }, 'ReceiveStock'>;

export function ReceiveStockScreen({ navigation, route }: Props) {
  const { getItem, receiveStock } = useInventory();
  const { showToast } = useToast();
  const item = getItem(route.params.itemId);
  const [quantity, setQuantity] = useState('');
  const [barcode, setBarcode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [scanNote, setScanNote] = useState<string | null>(null);

  const onScan = useCallback(() => {
    setScanNote('Camera access is a placeholder in this preview. Enter the barcode below if you have it.');
    if (item?.barcode) {
      setBarcode(item.barcode);
    }
  }, [item]);

  const onConfirm = useCallback(async () => {
    if (!item) {
      return;
    }
    const parsed = parseNumber(quantity);
    if (parsed == null || parsed <= 0) {
      setError('Enter a quantity greater than 0');
      return;
    }
    if (barcode.trim() && item.barcode && barcode.trim() !== item.barcode) {
      setError('Barcode does not match this item');
      return;
    }
    setSaving(true);
    try {
      await receiveStock(item.id, parsed);
      showToast(`Received ${formatStock(parsed)} ${item.unit}`);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  }, [barcode, item, navigation, quantity, receiveStock, showToast]);

  if (!item) {
    return (
      <Screen>
        <EmptyState
          icon={<PackagePlus size={28} color={colors.textSecondary} />}
          title="Item not found"
          message="Go back and choose an item to receive stock."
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
            On hand · {formatStock(item.currentStock)} {item.unit}
          </Text>
          <Input
            label="Quantity received"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="decimal-pad"
            placeholder="0"
            error={error}
          />
          <Card style={styles.scan}>
            <View style={styles.scanHeader}>
              <Camera size={20} color={colors.accent} />
              <Text style={styles.scanTitle}>Barcode scan</Text>
            </View>
            <Text style={styles.scanCopy}>
              Camera permission placeholder. Scanning will be available when the camera module is connected.
            </Text>
            <Button
              label="Scan barcode"
              variant="secondary"
              onPress={onScan}
              icon={<Camera size={18} color={colors.text} />}
            />
            {scanNote ? <Text style={styles.note}>{scanNote}</Text> : null}
            <Input
              label="Barcode (optional)"
              value={barcode}
              onChangeText={setBarcode}
              placeholder={item.barcode || 'Optional'}
              autoCapitalize="none"
            />
          </Card>
          <Button
            label="Confirm receipt"
            onPress={onConfirm}
            loading={saving}
            icon={<PackagePlus size={18} color={colors.white} />}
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
  scan: {
    gap: spacing.md,
    backgroundColor: colors.backgroundSecondary,
  },
  scanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  scanTitle: {
    ...typography.heading,
    color: colors.text,
  },
  scanCopy: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  note: {
    ...typography.caption,
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
});
