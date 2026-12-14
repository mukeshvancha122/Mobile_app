import React, { memo, useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../../theme';
import { ColumnMapping, EXPECTED_COLUMNS, ExpectedColumn } from '../../../utils/excel';

type Props = {
  headers: string[];
  mapping: ColumnMapping;
  onChange: (column: ExpectedColumn, header: string | null) => void;
};

function ColumnMappingCardComponent({ headers, mapping, onChange }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Confirm column mapping</Text>
      <Text style={styles.copy}>
        Match each inventory field to a column from your file. Cost and Barcode are optional.
      </Text>
      {EXPECTED_COLUMNS.map((column) => (
        <View key={column} style={styles.block}>
          <Text style={styles.label}>{column}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <MappingChip
              label="Skip"
              selected={!mapping[column]}
              column={column}
              header={null}
              onChange={onChange}
            />
            {headers.map((header) => (
              <MappingChip
                key={`${column}-${header}`}
                label={header}
                selected={mapping[column] === header}
                column={column}
                header={header}
                onChange={onChange}
              />
            ))}
          </ScrollView>
        </View>
      ))}
    </View>
  );
}

const MappingChip = memo(function MappingChip({
  label,
  selected,
  column,
  header,
  onChange,
}: {
  label: string;
  selected: boolean;
  column: ExpectedColumn;
  header: string | null;
  onChange: (column: ExpectedColumn, header: string | null) => void;
}) {
  const handlePress = useCallback(() => {
    onChange(column, header);
  }, [column, header, onChange]);

  return (
    <Pressable onPress={handlePress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.backgroundSecondary,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  copy: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  block: {
    gap: spacing.sm,
  },
  label: {
    ...typography.label,
    color: colors.text,
  },
  chips: {
    gap: spacing.sm,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentMuted,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  chipLabelSelected: {
    color: colors.accent,
    fontWeight: '600',
  },
});

export const ColumnMappingCard = memo(ColumnMappingCardComponent);
