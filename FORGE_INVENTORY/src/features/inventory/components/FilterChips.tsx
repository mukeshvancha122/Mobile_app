import React, { memo, useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip } from '../../../components/ui/Chip';
import { spacing } from '../../../theme';
import { CATEGORIES, StockFilter } from '../types';

type Props = {
  filter: StockFilter;
  category: string | null;
  onFilterChange: (filter: StockFilter) => void;
  onCategoryChange: (category: string | null) => void;
};

function FilterChipsComponent({ filter, category, onFilterChange, onCategoryChange }: Props) {
  const selectAll = useCallback(() => {
    onFilterChange('all');
    onCategoryChange(null);
  }, [onCategoryChange, onFilterChange]);

  const selectLow = useCallback(() => {
    onFilterChange('low');
    onCategoryChange(null);
  }, [onCategoryChange, onFilterChange]);

  const selectCategories = useCallback(() => {
    onFilterChange('categories');
  }, [onFilterChange]);

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        <Chip label="All" selected={filter === 'all'} onPress={selectAll} />
        <Chip label="Low Stock" selected={filter === 'low'} onPress={selectLow} />
        <Chip label="Categories" selected={filter === 'categories'} onPress={selectCategories} />
      </ScrollView>
      {filter === 'categories' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
        >
          <CategoryChip
            label="Any"
            selected={category == null}
            value={null}
            onSelect={onCategoryChange}
          />
          {CATEGORIES.map((name) => (
            <CategoryChip
              key={name}
              label={name}
              selected={category === name}
              value={name}
              onSelect={onCategoryChange}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const CategoryChip = memo(function CategoryChip({
  label,
  selected,
  value,
  onSelect,
}: {
  label: string;
  selected: boolean;
  value: string | null;
  onSelect: (category: string | null) => void;
}) {
  const handlePress = useCallback(() => {
    onSelect(value);
  }, [onSelect, value]);

  return <Chip label={label} selected={selected} onPress={handlePress} />;
});

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  row: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
});

export const FilterChips = memo(FilterChipsComponent);
