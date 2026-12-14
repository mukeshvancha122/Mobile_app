import React, { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Plus } from 'lucide-react-native';
import { colors, radius, shadow, touch } from '../../theme';

type Props = {
  onPress: () => void;
  accessibilityLabel?: string;
};

function FABComponent({ onPress, accessibilityLabel = 'Add item' }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
    >
      <Plus color={colors.white} size={24} strokeWidth={2.2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    minWidth: touch.min,
    minHeight: touch.min,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.fab,
  },
  pressed: {
    opacity: 0.9,
  },
});

export const FAB = memo(FABComponent);
