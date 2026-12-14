import React, { memo, useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { INVENTORY_ROW_HEIGHT } from '../../components/inventory/constants';

function SkeletonBlock({ height, width }: { height: number; width?: number | `${number}%` }) {
  const [opacity] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.block,
        { height, width: width ?? '100%', opacity },
      ]}
    />
  );
}

function InventorySkeletonComponent() {
  return (
    <View style={styles.list}>
      {Array.from({ length: 8 }).map((_, index) => (
        <View key={index} style={styles.row}>
          <SkeletonBlock height={44} width={44} />
          <View style={styles.meta}>
            <SkeletonBlock height={14} width="62%" />
            <SkeletonBlock height={12} width="38%" />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  row: {
    height: INVENTORY_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  meta: {
    flex: 1,
    gap: spacing.sm,
  },
  block: {
    backgroundColor: colors.skeleton,
    borderRadius: radius.sm,
  },
});

export const InventorySkeleton = memo(InventorySkeletonComponent);
export const Skeleton = memo(SkeletonBlock);
