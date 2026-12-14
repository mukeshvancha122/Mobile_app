import React, { memo, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Chip } from '../../../components/ui/Chip';
import { Input } from '../../../components/ui/Input';
import { colors, spacing, typography } from '../../../theme';
import { CATEGORIES, UNITS } from '../types';
import { ItemFormErrors, ItemFormValues } from '../hooks/useItemForm';

type Props = {
  values: ItemFormValues;
  errors: ItemFormErrors;
  onChange: (key: keyof ItemFormValues, value: string) => void;
};

function ItemFormFieldsComponent({ values, errors, onChange }: Props) {
  const onName = useCallback((text: string) => onChange('name', text), [onChange]);
  const onStock = useCallback((text: string) => onChange('currentStock', text), [onChange]);
  const onPar = useCallback((text: string) => onChange('parLevel', text), [onChange]);
  const onCost = useCallback((text: string) => onChange('cost', text), [onChange]);
  const onBarcode = useCallback((text: string) => onChange('barcode', text), [onChange]);

  return (
    <View style={styles.wrap}>
      <Input
        label="Name"
        value={values.name}
        onChangeText={onName}
        placeholder="e.g. Roma Tomato"
        error={errors.name}
        autoCapitalize="words"
      />
      <View style={styles.group}>
        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((category) => (
            <OptionChip
              key={category}
              label={category}
              selected={values.category === category}
              field="category"
              value={category}
              onChange={onChange}
            />
          ))}
        </ScrollView>
        {errors.category ? <Text style={styles.error}>{errors.category}</Text> : null}
      </View>
      <View style={styles.group}>
        <Text style={styles.label}>Unit</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {UNITS.map((unit) => (
            <OptionChip
              key={unit}
              label={unit}
              selected={values.unit === unit}
              field="unit"
              value={unit}
              onChange={onChange}
            />
          ))}
        </ScrollView>
        {errors.unit ? <Text style={styles.error}>{errors.unit}</Text> : null}
      </View>
      <Input
        label="Current stock"
        value={values.currentStock}
        onChangeText={onStock}
        placeholder="0"
        keyboardType="decimal-pad"
        error={errors.currentStock}
      />
      <Input
        label="Par level"
        value={values.parLevel}
        onChangeText={onPar}
        placeholder="0"
        keyboardType="decimal-pad"
        error={errors.parLevel}
        hint="Items below this amount show as low stock"
      />
      <Input
        label="Cost (optional)"
        value={values.cost}
        onChangeText={onCost}
        placeholder="0.00"
        keyboardType="decimal-pad"
        error={errors.cost}
      />
      <Input
        label="Barcode (optional)"
        value={values.barcode}
        onChangeText={onBarcode}
        placeholder="Scan or type"
        autoCapitalize="none"
      />
    </View>
  );
}

const OptionChip = memo(function OptionChip({
  label,
  selected,
  field,
  value,
  onChange,
}: {
  label: string;
  selected: boolean;
  field: keyof ItemFormValues;
  value: string;
  onChange: (key: keyof ItemFormValues, value: string) => void;
}) {
  const handlePress = useCallback(() => {
    onChange(field, value);
  }, [field, onChange, value]);
  return <Chip label={label} selected={selected} onPress={handlePress} />;
});

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.lg,
  },
  group: {
    gap: spacing.sm,
  },
  label: {
    ...typography.label,
    color: colors.text,
  },
  chips: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  error: {
    ...typography.caption,
    color: colors.error,
  },
});

export const ItemFormFields = memo(ItemFormFieldsComponent);
