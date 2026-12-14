import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Download, RotateCcw, Trash2 } from 'lucide-react-native';
import { Button, Card, Screen, useToast } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import { confirmAction } from '../../../utils/confirm';
import { exportInventory } from '../../../utils/excel';
import { useInventory } from '../hooks/InventoryContext';

export function SettingsScreen() {
  const { items, clearData, restoreSample } = useInventory();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  const onExport = useCallback(async () => {
    setBusy(true);
    try {
      await exportInventory(items);
      showToast('Export ready');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Export failed', 'error');
    } finally {
      setBusy(false);
    }
  }, [items, showToast]);

  const onClear = useCallback(() => {
    confirmAction(
      'Clear inventory',
      'This removes all local items from this device.',
      'Clear',
      () => {
        void clearData().then(() => showToast('Inventory cleared'));
      },
      true,
    );
  }, [clearData, showToast]);

  const onRestore = useCallback(() => {
    confirmAction('Restore sample data', 'Replace local inventory with the sample catalog?', 'Restore', () => {
      void restoreSample().then(() => showToast('Sample data restored'));
    });
  }, [restoreSample, showToast]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Settings</Text>
        <Card style={styles.card}>
          <Text style={styles.heading}>Appearance</Text>
          <Text style={styles.copy}>
            This preview uses a light theme with a calm teal accent, high contrast text, and generous
            spacing to keep daily inventory work easy on the eyes.
          </Text>
        </Card>
        <Card style={styles.card}>
          <Text style={styles.heading}>Local data</Text>
          <Text style={styles.copy}>{items.length} items stored on this device.</Text>
          <Button
            label="Export inventory"
            variant="secondary"
            onPress={onExport}
            loading={busy}
            icon={<Download size={18} color={colors.text} />}
          />
          <Button
            label="Restore sample data"
            variant="secondary"
            onPress={onRestore}
            icon={<RotateCcw size={18} color={colors.text} />}
          />
          <Button
            label="Clear data"
            variant="danger"
            onPress={onClear}
            icon={<Trash2 size={18} color={colors.error} />}
          />
        </Card>
        <View>
          <Text style={styles.footnote}>Forge Inventory · local preview · no backend yet</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.huge,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  card: {
    gap: spacing.md,
  },
  heading: {
    ...typography.heading,
    color: colors.text,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
  },
  footnote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
