import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChartNoAxesColumn } from 'lucide-react-native';
import { EmptyState, Screen } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';

export function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <Screen>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.copy}>Stock movement and spend trends.</Text>
      </View>
      <EmptyState
        icon={<ChartNoAxesColumn size={28} color={colors.textSecondary} />}
        title="Analytics open in a later phase"
        message="Owners will see reorder frequency, low-stock trends, and spend by category."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: 4,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
