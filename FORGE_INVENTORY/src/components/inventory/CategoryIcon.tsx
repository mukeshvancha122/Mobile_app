import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Apple,
  Beef,
  Box,
  Coffee,
  Droplets,
  Milk,
  Package,
  Wheat,
} from 'lucide-react-native';
import { colors, radius } from '../../theme';

const ICONS: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  Produce: Apple,
  Dairy: Milk,
  Meat: Beef,
  'Dry Goods': Wheat,
  Beverages: Coffee,
  Cleaning: Droplets,
  Packaging: Box,
  Other: Package,
};

type Props = {
  category: string;
  size?: number;
};

function CategoryIconComponent({ category, size = 44 }: Props) {
  const Icon = ICONS[category] ?? Package;
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: radius.md }]}>
      <Icon size={20} color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const CategoryIcon = memo(CategoryIconComponent);
