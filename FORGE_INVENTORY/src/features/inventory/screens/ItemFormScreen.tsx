import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Check, ShieldAlert } from 'lucide-react-native';
import { Button, EmptyState, Screen, useToast } from '../../../components/ui';
import { colors, spacing } from '../../../theme';
import { ItemFormFields } from '../components/ItemFormFields';
import { useRole } from '../../../hooks/useRole';
import { useInventory } from '../hooks/InventoryContext';
import { useItemForm } from '../hooks/useItemForm';

type Props = NativeStackScreenProps<
  { ItemForm: { itemId?: string }; ItemDetail: { itemId: string } },
  'ItemForm'
>;

export function ItemFormScreen({ navigation, route }: Props) {
  const { getItem, addItem, updateItem } = useInventory();
  const { canManageInventory } = useRole();
  const { showToast } = useToast();
  const existing = route.params?.itemId ? getItem(route.params.itemId) : undefined;
  const form = useItemForm(existing);
  const [saving, setSaving] = useState(false);

  const onSave = useCallback(async () => {
    const input = form.validate();
    if (!input) {
      showToast('Check the highlighted fields', 'error');
      return;
    }
    setSaving(true);
    try {
      if (existing) {
        await updateItem(existing.id, input);
        showToast('Item updated');
        navigation.goBack();
      } else {
        const created = await addItem(input);
        showToast('Item added');
        navigation.replace('ItemDetail', { itemId: created.id });
      }
    } finally {
      setSaving(false);
    }
  }, [addItem, existing, form, navigation, showToast, updateItem]);

  if (!canManageInventory) {
    return (
      <Screen>
        <EmptyState
          icon={<ShieldAlert size={28} color={colors.textSecondary} />}
          title="Owners only"
          message="Employees can view items, receive stock, and log usage."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ItemFormFields values={form.values} errors={form.errors} onChange={form.setField} />
          <Button
            label={existing ? 'Save changes' : 'Add item'}
            onPress={onSave}
            loading={saving}
            icon={<Check size={18} color={colors.white} />}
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
    gap: spacing.xl,
    paddingBottom: spacing.huge,
  },
});
